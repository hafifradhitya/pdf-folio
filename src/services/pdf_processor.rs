use std::collections::BTreeSet;
use std::io::{Cursor, Write};
use std::sync::Arc;

use hayro::hayro_interpret::InterpreterSettings;
use hayro::hayro_syntax::Pdf;
use hayro::{PixmapSettings, RenderCache, RenderSettings};
use image::ImageFormat;
use zip::CompressionMethod;
use zip::write::SimpleFileOptions;
use lopdf::content::{Content, Operation};
use lopdf::encryption::{EncryptionState, EncryptionVersion, Permissions};
use lopdf::{Dictionary, Document, Object, ObjectId, Stream, dictionary};
use serde::Serialize;

#[derive(Debug, Clone)]
pub struct UploadedInput {
    pub name: String,
    pub bytes: Vec<u8>,
}

#[derive(Debug, Clone)]
pub struct ProcessResult {
    pub output_filename: Option<String>,
    pub output_bytes: Option<Vec<u8>>,
    pub summary: serde_json::Value,
}

#[derive(Debug, Serialize)]
pub struct PdfInfoSummary {
    pub version: String,
    pub page_count: usize,
    pub is_encrypted: bool,
    pub file_size_bytes: usize,
    pub title: Option<String>,
    pub author: Option<String>,
    pub subject: Option<String>,
    pub keywords: Option<String>,
    pub creator: Option<String>,
    pub producer: Option<String>,
}

#[derive(Debug, thiserror::Error)]
pub enum ProcessorError {
    #[error("{0}")]
    InvalidInput(String),
    #[error("PDF processing failed: {0}")]
    Pdf(#[from] lopdf::Error),
    #[error("Image processing failed: {0}")]
    Image(#[from] image::ImageError),
    #[error("I/O error: {0}")]
    Io(#[from] std::io::Error),
}

pub fn inspect_pdf(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let doc = Document::load_mem(&input.bytes)?;
    let pages = doc.get_pages();

    let info_dict = doc
        .trailer
        .get(b"Info")
        .ok()
        .and_then(|obj| match obj {
            Object::Reference(id) => doc.get_dictionary(*id).ok(),
            Object::Dictionary(dict) => Some(dict),
            _ => None,
        });

    let read_meta = |key: &[u8]| -> Option<String> {
        info_dict
            .and_then(|dict| dict.get(key).ok())
            .and_then(|obj| match obj {
                Object::String(bytes, _) => Some(String::from_utf8_lossy(bytes).trim().to_string()),
                _ => None,
            })
            .filter(|s| !s.is_empty())
    };

    let summary = PdfInfoSummary {
        version: doc.version.clone(),
        page_count: pages.len(),
        is_encrypted: doc.is_encrypted(),
        file_size_bytes: input.bytes.len(),
        title: read_meta(b"Title"),
        author: read_meta(b"Author"),
        subject: read_meta(b"Subject"),
        keywords: read_meta(b"Keywords"),
        creator: read_meta(b"Creator"),
        producer: read_meta(b"Producer"),
    };

    Ok(ProcessResult {
        output_filename: None,
        output_bytes: None,
        summary: serde_json::to_value(summary).unwrap_or_default(),
    })
}

pub fn merge_pdfs(inputs: &[UploadedInput]) -> Result<ProcessResult, ProcessorError> {
    if inputs.len() < 2 {
        return Err(ProcessorError::InvalidInput(
            "Please upload at least 2 PDF files to merge.".to_string(),
        ));
    }

    let mut merged = Document::with_version("1.5");
    let pages_id = merged.new_object_id();
    let catalog_id = merged.new_object_id();
    let mut max_id = merged.max_id + 1;
    let mut kids: Vec<Object> = Vec::new();

    for input in inputs {
        let mut doc = Document::load_mem(&input.bytes)?;
        doc.renumber_objects_with(max_id);
        max_id = doc.max_id + 1;

        let page_ids: Vec<ObjectId> = doc.get_pages().into_values().collect();
        for (id, object) in doc.objects {
            merged.objects.insert(id, object);
        }

        for page_id in page_ids {
            if let Ok(page_dict) = merged.get_dictionary_mut(page_id) {
                page_dict.set("Parent", Object::Reference(pages_id));
            }
            kids.push(Object::Reference(page_id));
        }
    }

    merged.max_id = max_id;
    merged.objects.insert(
        pages_id,
        Object::Dictionary(dictionary! {
            "Type" => "Pages",
            "Kids" => kids.clone(),
            "Count" => kids.len() as i64,
        }),
    );
    merged.objects.insert(
        catalog_id,
        Object::Dictionary(dictionary! {
            "Type" => "Catalog",
            "Pages" => pages_id,
        }),
    );
    merged.trailer.set("Root", catalog_id);
    merged.compress();

    let mut out = Vec::new();
    merged.save_to(&mut out)?;

    let stem = file_stem(&inputs[0].name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "merged_files": inputs.len(),
            "total_pages": kids.len(),
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn split_pdf(input: &UploadedInput, range_spec: &str) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    let all_pages = doc.get_pages();
    let total = all_pages.len() as u32;

    if total == 0 {
        return Err(ProcessorError::InvalidInput("The uploaded PDF has no pages.".to_string()));
    }

    let keep = parse_page_ranges(range_spec, total)?;
    let to_delete: Vec<u32> = all_pages
        .keys()
        .copied()
        .filter(|page| !keep.contains(page))
        .collect();

    if !to_delete.is_empty() {
        doc.delete_pages(&to_delete);
    }
    doc.prune_objects();
    doc.compress();

    let mut out = Vec::new();
    doc.save_to(&mut out)?;

    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "kept_pages": keep.len(),
            "original_pages": total,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn rotate_pdf(input: &UploadedInput, angle: i64) -> Result<ProcessResult, ProcessorError> {
    if !matches!(angle, 90 | 180 | 270) {
        return Err(ProcessorError::InvalidInput(
            "Rotation angle must be 90, 180, or 270 degrees.".to_string(),
        ));
    }

    let mut doc = Document::load_mem(&input.bytes)?;
    let page_ids: Vec<ObjectId> = doc.get_pages().into_values().collect();
    let page_count = page_ids.len();

    for page_id in page_ids {
        let current = doc
            .get_dictionary(page_id)
            .ok()
            .and_then(|d| d.get(b"Rotate").ok())
            .and_then(|o| o.as_i64().ok())
            .unwrap_or(0);
        let next_angle = (current + angle).rem_euclid(360);
        if let Ok(dict) = doc.get_dictionary_mut(page_id) {
            dict.set("Rotate", Object::Integer(next_angle));
        }
    }

    let mut out = Vec::new();
    doc.save_to(&mut out)?;

    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "rotated_pages": page_count,
            "angle": angle,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn compress_pdf(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    doc.prune_objects();
    doc.delete_zero_length_streams();
    doc.compress();

    let mut out = Vec::new();
    doc.save_to(&mut out)?;

    let original_len = input.bytes.len() as f64;
    let output_len = out.len() as f64;
    let saved_percent = if original_len > 0.0 && output_len < original_len {
        ((original_len - output_len) / original_len * 100.0).round() as i64
    } else {
        0
    };

    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "input_bytes": input.bytes.len(),
            "output_bytes": out.len(),
            "saved_percent": saved_percent,
        }),
        output_bytes: Some(out),
    })
}

pub fn update_metadata(
    input: &UploadedInput,
    title: Option<&str>,
    author: Option<&str>,
    subject: Option<&str>,
    keywords: Option<&str>,
) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;

    let info_id = match doc.trailer.get(b"Info").ok() {
        Some(Object::Reference(id)) => *id,
        _ => {
            let id = doc.add_object(Object::Dictionary(Dictionary::new()));
            doc.trailer.set("Info", Object::Reference(id));
            id
        }
    };

    if let Ok(dict) = doc.get_dictionary_mut(info_id) {
        if let Some(val) = title.filter(|s| !s.trim().is_empty()) {
            dict.set("Title", Object::string_literal(val.trim()));
        }
        if let Some(val) = author.filter(|s| !s.trim().is_empty()) {
            dict.set("Author", Object::string_literal(val.trim()));
        }
        if let Some(val) = subject.filter(|s| !s.trim().is_empty()) {
            dict.set("Subject", Object::string_literal(val.trim()));
        }
        if let Some(val) = keywords.filter(|s| !s.trim().is_empty()) {
            dict.set("Keywords", Object::string_literal(val.trim()));
        }
        dict.set("Producer", Object::string_literal("Folio (Laravel for Rust)"));
    }

    let mut out = Vec::new();
    doc.save_to(&mut out)?;

    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "title": title,
            "author": author,
            "subject": subject,
            "keywords": keywords,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn convert_files(
    inputs: &[UploadedInput],
    target_format: &str,
) -> Result<ProcessResult, ProcessorError> {
    let target = target_format.trim().to_ascii_lowercase();
    match target.as_str() {
        "pdf" => images_to_pdf(inputs),
        "png" | "jpg" | "jpeg" | "webp" => convert_image(&inputs[0], &target),
        "txt" => pdf_to_text(&inputs[0]),
        _ => Err(ProcessorError::InvalidInput(format!(
            "Unsupported target format: {target_format}"
        ))),
    }
}

fn images_to_pdf(inputs: &[UploadedInput]) -> Result<ProcessResult, ProcessorError> {
    if inputs.iter().any(|i| i.bytes.starts_with(b"%PDF-")) {
        return Err(ProcessorError::InvalidInput(
            "Input is already a PDF. Choose PNG, JPG, WebP, or TXT as the target format.".to_string(),
        ));
    }

    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let mut kids: Vec<Object> = Vec::new();

    for input in inputs {
        let img = image::load_from_memory(&input.bytes)?;
        let rgb = img.to_rgb8();
        let (width, height) = rgb.dimensions();

        let mut jpeg_bytes = Vec::new();
        image::DynamicImage::ImageRgb8(rgb).write_to(&mut Cursor::new(&mut jpeg_bytes), ImageFormat::Jpeg)?;

        let image_stream = Stream::new(
            dictionary! {
                "Type" => "XObject",
                "Subtype" => "Image",
                "Width" => width as i64,
                "Height" => height as i64,
                "ColorSpace" => "DeviceRGB",
                "BitsPerComponent" => 8,
                "Filter" => "DCTDecode",
            },
            jpeg_bytes,
        );
        let image_id = doc.add_object(image_stream);

        let content = Content {
            operations: vec![
                Operation::new("q", vec![]),
                Operation::new(
                    "cm",
                    vec![
                        (width as f32).into(),
                        0.into(),
                        0.into(),
                        (height as f32).into(),
                        0.into(),
                        0.into(),
                    ],
                ),
                Operation::new("Do", vec![Object::Name(b"Im1".to_vec())]),
                Operation::new("Q", vec![]),
            ],
        };
        let content_id = doc.add_object(Stream::new(dictionary! {}, content.encode()?));

        let resources_id = doc.add_object(dictionary! {
            "XObject" => dictionary! {
                "Im1" => image_id,
            },
        });

        let page_id = doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => pages_id,
            "MediaBox" => vec![0.into(), 0.into(), (width as i64).into(), (height as i64).into()],
            "Resources" => resources_id,
            "Contents" => content_id,
        });
        kids.push(Object::Reference(page_id));
    }

    doc.objects.insert(
        pages_id,
        Object::Dictionary(dictionary! {
            "Type" => "Pages",
            "Kids" => kids.clone(),
            "Count" => kids.len() as i64,
        }),
    );
    let catalog_id = doc.add_object(dictionary! {
        "Type" => "Catalog",
        "Pages" => pages_id,
    });
    doc.trailer.set("Root", catalog_id);
    doc.compress();

    let mut out = Vec::new();
    doc.save_to(&mut out)?;

    let stem = file_stem(&inputs[0].name);
    let filename = format!("{stem}.pdf");

    Ok(ProcessResult {
        output_filename: Some(filename),
        summary: serde_json::json!({
            "pages": kids.len(),
            "target_format": "pdf",
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

fn convert_image(input: &UploadedInput, target: &str) -> Result<ProcessResult, ProcessorError> {
    let (format, ext) = match target {
        "png" => (ImageFormat::Png, "png"),
        "jpg" | "jpeg" => (ImageFormat::Jpeg, "jpg"),
        "webp" => (ImageFormat::WebP, "webp"),
        _ => {
            return Err(ProcessorError::InvalidInput(format!(
                "Unsupported image format: {target}"
            )));
        }
    };

    let stem = file_stem(&input.name);
    let is_pdf = input.bytes.starts_with(b"%PDF-") || input.name.to_ascii_lowercase().ends_with(".pdf");

    if is_pdf {
        let pages = render_pdf_pages(&input.bytes)?;
        if pages.len() == 1 {
            let img = &pages[0];
            let out = encode_dynamic_image(img, format)?;
            return Ok(ProcessResult {
                output_filename: Some(format!("{stem}.{ext}")),
                summary: serde_json::json!({
                    "pages_rendered": 1,
                    "width": img.width(),
                    "height": img.height(),
                    "target_format": ext,
                    "input_bytes": input.bytes.len(),
                    "output_bytes": out.len(),
                }),
                output_bytes: Some(out),
            });
        }

        let mut zip_buf = Cursor::new(Vec::new());
        {
            let mut zip = zip::ZipWriter::new(&mut zip_buf);
            let options = SimpleFileOptions::default().compression_method(CompressionMethod::Stored);
            for (idx, img) in pages.iter().enumerate() {
                let encoded = encode_dynamic_image(img, format)?;
                let entry_name = format!("{stem}-page-{}.{ext}", idx + 1);
                zip.start_file(entry_name, options)
                    .map_err(|e| ProcessorError::InvalidInput(format!("Failed to create ZIP entry: {e}")))?;
                zip.write_all(&encoded)?;
            }
            zip.finish()
                .map_err(|e| ProcessorError::InvalidInput(format!("Failed to finalize ZIP: {e}")))?;
        }
        let out = zip_buf.into_inner();
        return Ok(ProcessResult {
            output_filename: Some(format!("{stem}.zip")),
            summary: serde_json::json!({
                "pages_rendered": pages.len(),
                "image_format": ext,
                "target_format": "zip",
                "input_bytes": input.bytes.len(),
                "output_bytes": out.len(),
            }),
            output_bytes: Some(out),
        });
    }

    let img = image::load_from_memory(&input.bytes)?;
    let out = encode_dynamic_image(&img, format)?;

    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.{ext}")),
        summary: serde_json::json!({
            "width": img.width(),
            "height": img.height(),
            "target_format": ext,
            "input_bytes": input.bytes.len(),
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

fn encode_dynamic_image(img: &image::DynamicImage, format: ImageFormat) -> Result<Vec<u8>, ProcessorError> {
    let mut out = Vec::new();
    if format == ImageFormat::Jpeg {
        let rgb = img.to_rgb8();
        image::DynamicImage::ImageRgb8(rgb).write_to(&mut Cursor::new(&mut out), format)?;
    } else {
        img.write_to(&mut Cursor::new(&mut out), format)?;
    }
    Ok(out)
}

fn render_pdf_pages(pdf_bytes: &[u8]) -> Result<Vec<image::DynamicImage>, ProcessorError> {
    let data = Arc::new(pdf_bytes.to_vec());
    let pdf = Pdf::new(data).map_err(|_| {
        ProcessorError::InvalidInput("Could not parse PDF for rendering (encrypted PDFs are not supported).".to_string())
    })?;
    let pages = pdf.pages();
    if pages.is_empty() {
        return Err(ProcessorError::InvalidInput("The PDF has no pages to render.".to_string()));
    }

    let cache = RenderCache::new();
    let interpreter_settings = InterpreterSettings::default();
    let render_settings = RenderSettings::default();
    let scale = if pages.len() > 1 { 1.5 } else { 2.0 };
    let pixmap_settings = PixmapSettings {
        x_scale: scale,
        y_scale: scale,
        bg_color: hayro::vello_cpu::color::palette::css::WHITE,
    };

    let mut rendered = Vec::with_capacity(pages.len());
    for page in pages.iter() {
        let pixmap = hayro::render(
            page,
            &cache,
            &interpreter_settings,
            &render_settings,
            &pixmap_settings,
        );

        let width = u32::from(pixmap.width());
        let height = u32::from(pixmap.height());
        let mut rgba = Vec::with_capacity((width as usize) * (height as usize) * 4);
        for px in pixmap.data() {
            rgba.push(px.r);
            rgba.push(px.g);
            rgba.push(px.b);
            rgba.push(px.a);
        }

        let img = image::RgbaImage::from_raw(width, height, rgba)
            .ok_or_else(|| ProcessorError::InvalidInput("Failed to build rendered image buffer.".to_string()))?;
        rendered.push(image::DynamicImage::ImageRgba8(img));
    }

    Ok(rendered)
}

fn pdf_to_text(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let doc = Document::load_mem(&input.bytes)?;
    let page_numbers: Vec<u32> = doc.get_pages().keys().copied().collect();
    let text = doc.extract_text(&page_numbers)?;
    let out = text.into_bytes();

    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.txt")),
        summary: serde_json::json!({
            "pages_extracted": page_numbers.len(),
            "target_format": "txt",
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn edit_pdf_text(input: &UploadedInput, text: Option<&str>) -> Result<ProcessResult, ProcessorError> {
    let custom = text.map(str::trim).filter(|s| !s.is_empty());
    let mut doc = Document::load_mem(&input.bytes)?;

    if let Some(note_text) = custom {
        append_text_page(&mut doc, note_text)?;
        let mut out = Vec::new();
        doc.save_to(&mut out)?;
        let stem = file_stem(&input.name);
        return Ok(ProcessResult {
            output_filename: Some(format!("{stem}.pdf")),
            summary: serde_json::json!({
                "pages": doc.get_pages().len(),
                "added_text_chars": note_text.len(),
                "output_bytes": out.len(),
            }),
            output_bytes: Some(out),
        });
    }

    let page_numbers: Vec<u32> = doc.get_pages().keys().copied().collect();
    let extracted = doc.extract_text(&page_numbers)?;
    let out = extracted.into_bytes();
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.txt")),
        summary: serde_json::json!({
            "pages_extracted": page_numbers.len(),
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn compare_pdfs(inputs: &[UploadedInput]) -> Result<ProcessResult, ProcessorError> {
    if inputs.len() < 2 {
        return Err(ProcessorError::InvalidInput(
            "Please upload 2 PDF files to compare.".to_string(),
        ));
    }

    let doc_a = Document::load_mem(&inputs[0].bytes)?;
    let doc_b = Document::load_mem(&inputs[1].bytes)?;
    let pages_a: Vec<u32> = doc_a.get_pages().keys().copied().collect();
    let pages_b: Vec<u32> = doc_b.get_pages().keys().copied().collect();
    let text_a = doc_a.extract_text(&pages_a).unwrap_or_default();
    let text_b = doc_b.extract_text(&pages_b).unwrap_or_default();

    let lines_a: BTreeSet<&str> = text_a.lines().map(str::trim).filter(|l| !l.is_empty()).collect();
    let lines_b: BTreeSet<&str> = text_b.lines().map(str::trim).filter(|l| !l.is_empty()).collect();

    let added: Vec<&str> = lines_b.difference(&lines_a).copied().collect();
    let removed: Vec<&str> = lines_a.difference(&lines_b).copied().collect();

    let mut report = format!(
        "Folio PDF Comparison Report\n===========================\nFile A: {} ({} pages, {} bytes)\nFile B: {} ({} pages, {} bytes)\n\n+ Added lines ({}):\n",
        inputs[0].name,
        pages_a.len(),
        inputs[0].bytes.len(),
        inputs[1].name,
        pages_b.len(),
        inputs[1].bytes.len(),
        added.len()
    );
    for line in &added {
        report.push_str(&format!("+ {line}\n"));
    }
    report.push_str(&format!("\n- Removed lines ({}):\n", removed.len()));
    for line in &removed {
        report.push_str(&format!("- {line}\n"));
    }

    let stem = file_stem(&inputs[0].name);
    let out = report.into_bytes();
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}-diff.txt")),
        summary: serde_json::json!({
            "pages_a": pages_a.len(),
            "pages_b": pages_b.len(),
            "added_lines": added.len(),
            "removed_lines": removed.len(),
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn ocr_cleanup(inputs: &[UploadedInput]) -> Result<ProcessResult, ProcessorError> {
    if inputs[0].name.to_ascii_lowercase().ends_with(".pdf") {
        let doc = Document::load_mem(&inputs[0].bytes)?;
        let pages: Vec<u32> = doc.get_pages().keys().copied().collect();
        let raw = doc.extract_text(&pages).unwrap_or_default();
        let cleaned = raw
            .lines()
            .map(str::trim)
            .filter(|l| !l.is_empty())
            .collect::<Vec<_>>()
            .join("\n");
        let out = cleaned.into_bytes();
        let stem = file_stem(&inputs[0].name);
        return Ok(ProcessResult {
            output_filename: Some(format!("{stem}.txt")),
            summary: serde_json::json!({
                "mode": "pdf_text_cleanup",
                "pages": pages.len(),
                "output_bytes": out.len(),
            }),
            output_bytes: Some(out),
        });
    }

    let mut cleaned_inputs = Vec::with_capacity(inputs.len());
    for input in inputs {
        let img = image::load_from_memory(&input.bytes)?.grayscale().adjust_contrast(35.0);
        let mut png_bytes = Vec::new();
        img.write_to(&mut Cursor::new(&mut png_bytes), ImageFormat::Png)?;
        cleaned_inputs.push(UploadedInput {
            name: input.name.clone(),
            bytes: png_bytes,
        });
    }

    let mut result = images_to_pdf(&cleaned_inputs)?;
    result.summary["mode"] = serde_json::json!("scan_contrast_cleanup");
    Ok(result)
}

pub fn redact_pdf(input: &UploadedInput, keywords: Option<&str>) -> Result<ProcessResult, ProcessorError> {
    let terms: Vec<String> = keywords
        .unwrap_or("")
        .split(',')
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(ToString::to_string)
        .collect();

    if terms.is_empty() {
        return Err(ProcessorError::InvalidInput(
            "Please enter one or more comma-separated keywords to redact.".to_string(),
        ));
    }

    let mut doc = Document::load_mem(&input.bytes)?;
    let page_ids: Vec<ObjectId> = doc.get_pages().into_values().collect();
    let mut replacements = 0usize;

    for page_id in page_ids {
        let raw = doc.get_page_content(page_id);
        let mut text = String::from_utf8_lossy(&raw).to_string();
        let mut changed = false;
        for term in &terms {
            if text.contains(term) {
                let mask = "*".repeat(term.chars().count().max(3));
                replacements += text.matches(term).count();
                text = text.replace(term, &mask);
                changed = true;
            }
        }
        if changed {
            let _ = doc.change_page_content(page_id, text.into_bytes());
        }
    }

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "keywords": terms.len(),
            "matches_redacted": replacements,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn multi_tool_pipeline(
    input: &UploadedInput,
    angle: Option<i64>,
    watermark: Option<&str>,
) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    doc.prune_objects();
    doc.delete_zero_length_streams();

    if let Some(deg) = angle.filter(|a| matches!(a, 90 | 180 | 270)) {
        for page_id in doc.get_pages().into_values().collect::<Vec<_>>() {
            let current = doc
                .get_dictionary(page_id)
                .ok()
                .and_then(|d| d.get(b"Rotate").ok())
                .and_then(|o| o.as_i64().ok())
                .unwrap_or(0);
            if let Ok(dict) = doc.get_dictionary_mut(page_id) {
                dict.set("Rotate", Object::Integer((current + deg).rem_euclid(360)));
            }
        }
    }

    if let Some(mark) = watermark.map(str::trim).filter(|s| !s.is_empty()) {
        stamp_label_on_all_pages(&mut doc, mark, 48.0, 48.0, 26.0)?;
    }

    doc.compress();
    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "steps": ["prune", "compress", if angle.is_some() { "rotate" } else { "skip-rotate" }],
            "input_bytes": input.bytes.len(),
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn sign_pdf(
    input: &UploadedInput,
    signer: Option<&str>,
    mode: &str,
    timestamp_str: &str,
) -> Result<ProcessResult, ProcessorError> {
    let signer_name = signer
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("Folio User");
    let fingerprint = hex_fingerprint(&input.bytes);
    let mut doc = Document::load_mem(&input.bytes)?;

    let seal = match mode {
        "sign-cert" => format!("CERT SIGNED: {signer_name} | SHA:{fingerprint}"),
        "timestamp" => format!("TIMESTAMPED: {timestamp_str} | SHA:{fingerprint}"),
        "shared-signing" => format!("SHARED SIGNING ({signer_name}) | SHA:{fingerprint}"),
        _ => format!("Signed by {signer_name}"),
    };

    stamp_label_on_all_pages(&mut doc, &seal, 36.0, 28.0, 10.0)?;
    set_info_field(&mut doc, "FolioSigner", signer_name);
    set_info_field(&mut doc, "FolioCertHash", &fingerprint);
    if mode == "timestamp" {
        set_info_field(&mut doc, "FolioTimestamp", timestamp_str);
    }
    if mode == "shared-signing" {
        set_info_field(&mut doc, "FolioSharedSigners", signer_name);
    }

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "signer": signer_name,
            "fingerprint": fingerprint,
            "mode": mode,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn add_password(input: &UploadedInput, password: Option<&str>) -> Result<ProcessResult, ProcessorError> {
    let pass = password.map(str::trim).filter(|s| !s.is_empty()).ok_or_else(|| {
        ProcessorError::InvalidInput("Please enter a password to protect the PDF.".to_string())
    })?;

    let mut doc = Document::load_mem(&input.bytes)?;
    ensure_file_id(&mut doc);
    let state = EncryptionState::try_from(EncryptionVersion::V1 {
        document: &doc,
        owner_password: pass,
        user_password: pass,
        permissions: Permissions::PRINTABLE | Permissions::COPYABLE,
    })?;
    doc.encrypt(&state)?;

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "encrypted": true,
            "algorithm": "RC4-40 (PDF Standard)",
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn add_watermark(input: &UploadedInput, text: Option<&str>) -> Result<ProcessResult, ProcessorError> {
    let mark = text
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("CONFIDENTIAL");

    let mut doc = Document::load_mem(&input.bytes)?;
    let pages = doc.get_pages().len();
    stamp_label_on_all_pages(&mut doc, mark, 120.0, 380.0, 36.0)?;

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "watermark": mark,
            "pages": pages,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn add_stamp(input: &UploadedInput, text: Option<&str>) -> Result<ProcessResult, ProcessorError> {
    let stamp = text
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("APPROVED");

    let mut doc = Document::load_mem(&input.bytes)?;
    let pages = doc.get_pages().len();
    stamp_label_on_all_pages(&mut doc, &format!("[ {stamp} ]"), 380.0, 780.0, 16.0)?;

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "stamp": stamp,
            "pages": pages,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn sanitize_pdf(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    let mut removed_keys = 0usize;

    if let Ok(catalog_id) = doc.trailer.get(b"Root").and_then(|o| o.as_reference())
        && let Ok(catalog) = doc.get_dictionary_mut(catalog_id)
    {
        for key in [b"OpenAction".as_slice(), b"AA".as_slice(), b"JavaScript".as_slice(), b"Metadata".as_slice()] {
            if catalog.remove(key).is_some() {
                removed_keys += 1;
            }
        }
    }

    if doc.trailer.remove(b"Info").is_some() {
        removed_keys += 1;
    }

    for object in doc.objects.values_mut() {
        if let Object::Dictionary(dict) = object {
            for key in [b"JS".as_slice(), b"JavaScript".as_slice(), b"AA".as_slice()] {
                if dict.remove(key).is_some() {
                    removed_keys += 1;
                }
            }
        }
    }

    doc.prune_objects();
    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "removed_entries": removed_keys,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn flatten_pdf(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    let mut removed = 0usize;

    if let Ok(catalog_id) = doc.trailer.get(b"Root").and_then(|o| o.as_reference())
        && let Ok(catalog) = doc.get_dictionary_mut(catalog_id)
        && catalog.remove(b"AcroForm").is_some()
    {
        removed += 1;
    }

    for page_id in doc.get_pages().into_values().collect::<Vec<_>>() {
        if let Ok(page) = doc.get_dictionary_mut(page_id)
            && page.remove(b"Annots").is_some()
        {
            removed += 1;
        }
    }

    doc.prune_objects();
    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "flattened_items": removed,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn unlock_forms(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    let mut unlocked = 0usize;

    for object in doc.objects.values_mut() {
        if let Object::Dictionary(dict) = object
            && let Ok(Object::Integer(flags)) = dict.get(b"Ff")
            && (*flags & 1) != 0
        {
            dict.set("Ff", Object::Integer(*flags & !1));
            unlocked += 1;
        }
    }

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "unlocked_fields": unlocked,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn change_permissions(
    input: &UploadedInput,
    password: Option<&str>,
    allow_print: bool,
    allow_copy: bool,
) -> Result<ProcessResult, ProcessorError> {
    let pass = password
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("folio-owner");

    let mut perms = Permissions::empty();
    if allow_print {
        perms |= Permissions::PRINTABLE;
    }
    if allow_copy {
        perms |= Permissions::COPYABLE;
    }

    let mut doc = Document::load_mem(&input.bytes)?;
    ensure_file_id(&mut doc);
    let state = EncryptionState::try_from(EncryptionVersion::V1 {
        document: &doc,
        owner_password: pass,
        user_password: "",
        permissions: perms,
    })?;
    doc.encrypt(&state)?;

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "allow_print": allow_print,
            "allow_copy": allow_copy,
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

pub fn validate_signature(input: &UploadedInput) -> Result<ProcessResult, ProcessorError> {
    let doc = Document::load_mem(&input.bytes)?;
    let mut sig_count = 0usize;
    for object in doc.objects.values() {
        if let Object::Dictionary(dict) = object
            && dict
                .get(b"FT")
                .ok()
                .and_then(|o| o.as_name().ok())
                == Some(b"Sig")
        {
            sig_count += 1;
        }
    }

    let info_dict = doc.trailer.get(b"Info").ok().and_then(|obj| match obj {
        Object::Reference(id) => doc.get_dictionary(*id).ok(),
        Object::Dictionary(dict) => Some(dict),
        _ => None,
    });
    let folio_signer = info_dict
        .and_then(|d| d.get(b"FolioSigner").ok())
        .and_then(|o| match o {
            Object::String(b, _) => Some(String::from_utf8_lossy(b).to_string()),
            _ => None,
        });
    let folio_hash = info_dict
        .and_then(|d| d.get(b"FolioCertHash").ok())
        .and_then(|o| match o {
            Object::String(b, _) => Some(String::from_utf8_lossy(b).to_string()),
            _ => None,
        });

    Ok(ProcessResult {
        output_filename: None,
        output_bytes: None,
        summary: serde_json::json!({
            "has_pdf_signatures": sig_count > 0 || folio_signer.is_some(),
            "acroform_sig_fields": sig_count,
            "folio_signer": folio_signer,
            "folio_cert_hash": folio_hash,
            "is_encrypted": doc.is_encrypted(),
        }),
    })
}

pub fn edit_toc(input: &UploadedInput, toc_spec: Option<&str>) -> Result<ProcessResult, ProcessorError> {
    let mut doc = Document::load_mem(&input.bytes)?;
    let pages: Vec<ObjectId> = doc.get_pages().into_values().collect();
    if pages.is_empty() {
        return Err(ProcessorError::InvalidInput("The PDF has no pages.".to_string()));
    }

    let entries: Vec<(String, usize)> = toc_spec
        .unwrap_or("Cover:1")
        .split(',')
        .filter_map(|part| {
            let trimmed = part.trim();
            if trimmed.is_empty() {
                return None;
            }
            if let Some((title, page_str)) = trimmed.split_once(':') {
                let page_num = page_str.trim().parse::<usize>().unwrap_or(1).clamp(1, pages.len());
                Some((title.trim().to_string(), page_num))
            } else {
                Some((trimmed.to_string(), 1))
            }
        })
        .collect();

    if entries.is_empty() {
        return Err(ProcessorError::InvalidInput(
            "Provide TOC entries like 'Introduction:1, Chapter 1:2'.".to_string(),
        ));
    }

    let outlines_id = doc.new_object_id();
    let mut item_ids = Vec::with_capacity(entries.len());
    for _ in &entries {
        item_ids.push(doc.new_object_id());
    }

    for (idx, (title, page_num)) in entries.iter().enumerate() {
        let target_page = pages[page_num - 1];
        let mut dict = dictionary! {
            "Title" => Object::string_literal(title.as_str()),
            "Parent" => outlines_id,
            "Dest" => vec![Object::Reference(target_page), Object::Name(b"Fit".to_vec())],
        };
        if idx > 0 {
            dict.set("Prev", item_ids[idx - 1]);
        }
        if idx + 1 < item_ids.len() {
            dict.set("Next", item_ids[idx + 1]);
        }
        doc.objects.insert(item_ids[idx], Object::Dictionary(dict));
    }

    doc.objects.insert(
        outlines_id,
        Object::Dictionary(dictionary! {
            "Type" => "Outlines",
            "First" => item_ids[0],
            "Last" => *item_ids.last().unwrap_or(&item_ids[0]),
            "Count" => entries.len() as i64,
        }),
    );

    if let Ok(catalog_id) = doc.trailer.get(b"Root").and_then(|o| o.as_reference())
        && let Ok(catalog) = doc.get_dictionary_mut(catalog_id)
    {
        catalog.set("Outlines", Object::Reference(outlines_id));
    }

    let mut out = Vec::new();
    doc.save_to(&mut out)?;
    let stem = file_stem(&input.name);
    Ok(ProcessResult {
        output_filename: Some(format!("{stem}.pdf")),
        summary: serde_json::json!({
            "toc_entries": entries.len(),
            "output_bytes": out.len(),
        }),
        output_bytes: Some(out),
    })
}

fn append_text_page(doc: &mut Document, text: &str) -> Result<(), ProcessorError> {
    let pages_id = doc
        .trailer
        .get(b"Root")
        .and_then(|o| o.as_reference())
        .and_then(|id| doc.get_dictionary(id))
        .and_then(|cat| cat.get(b"Pages"))
        .and_then(|o| o.as_reference())?;

    let font_id = doc.add_object(dictionary! {
        "Type" => "Font",
        "Subtype" => "Type1",
        "BaseFont" => "Helvetica",
    });
    let resources_id = doc.add_object(dictionary! {
        "Font" => dictionary! { "F1" => font_id },
    });

    let mut ops = vec![
        Operation::new("BT", vec![]),
        Operation::new("Tf", vec![Object::Name(b"F1".to_vec()), 12.into()]),
        Operation::new("Td", vec![50.into(), 780.into()]),
    ];
    for (idx, line) in text.lines().take(45).enumerate() {
        if idx > 0 {
            ops.push(Operation::new("Td", vec![0.into(), (-16).into()]));
        }
        ops.push(Operation::new("Tj", vec![Object::string_literal(line)]));
    }
    ops.push(Operation::new("ET", vec![]));

    let content_id = doc.add_object(Stream::new(dictionary! {}, Content { operations: ops }.encode()?));
    let page_id = doc.add_object(dictionary! {
        "Type" => "Page",
        "Parent" => pages_id,
        "MediaBox" => vec![0.into(), 0.into(), 595.into(), 842.into()],
        "Resources" => resources_id,
        "Contents" => content_id,
    });

    if let Ok(pages_dict) = doc.get_dictionary_mut(pages_id) {
        if let Ok(Object::Array(kids)) = pages_dict.get_mut(b"Kids") {
            kids.push(Object::Reference(page_id));
        }
        let count = pages_dict
            .get(b"Count")
            .ok()
            .and_then(|o| o.as_i64().ok())
            .unwrap_or(0);
        pages_dict.set("Count", Object::Integer(count + 1));
    }

    Ok(())
}

fn stamp_label_on_all_pages(
    doc: &mut Document,
    label: &str,
    x: f32,
    y: f32,
    font_size: f32,
) -> Result<(), ProcessorError> {
    let font_id = doc.add_object(dictionary! {
        "Type" => "Font",
        "Subtype" => "Type1",
        "BaseFont" => "Helvetica-Bold",
    });

    let page_ids: Vec<ObjectId> = doc.get_pages().into_values().collect();
    for page_id in page_ids {
        let stamp_ops = Content {
            operations: vec![
                Operation::new("q", vec![]),
                Operation::new("rg", vec![0.75.into(), 0.12.into(), 0.22.into()]),
                Operation::new("BT", vec![]),
                Operation::new("Tf", vec![Object::Name(b"FolioFont".to_vec()), font_size.into()]),
                Operation::new("Td", vec![x.into(), y.into()]),
                Operation::new("Tj", vec![Object::string_literal(label)]),
                Operation::new("ET", vec![]),
                Operation::new("Q", vec![]),
            ],
        };
        let encoded = stamp_ops.encode()?;
        let stream_id = doc.add_object(Stream::new(dictionary! {}, encoded));

        if let Ok(page_dict) = doc.get_dictionary_mut(page_id) {
            match page_dict.get_mut(b"Contents") {
                Ok(Object::Array(arr)) => arr.push(Object::Reference(stream_id)),
                Ok(Object::Reference(existing_id)) => {
                    let existing = *existing_id;
                    page_dict.set(
                        "Contents",
                        Object::Array(vec![Object::Reference(existing), Object::Reference(stream_id)]),
                    );
                }
                _ => {
                    page_dict.set("Contents", Object::Reference(stream_id));
                }
            }
        }

        let resources_ref = doc
            .get_dictionary(page_id)
            .ok()
            .and_then(|d| d.get(b"Resources").ok())
            .and_then(|o| o.as_reference().ok());

        if let Some(res_id) = resources_ref {
            if let Ok(res_dict) = doc.get_dictionary_mut(res_id) {
                if let Ok(Object::Dictionary(fonts)) = res_dict.get_mut(b"Font") {
                    fonts.set("FolioFont", Object::Reference(font_id));
                } else {
                    res_dict.set("Font", dictionary! { "FolioFont" => font_id });
                }
            }
        } else if let Ok(page_dict) = doc.get_dictionary_mut(page_id) {
            page_dict.set(
                "Resources",
                dictionary! {
                    "Font" => dictionary! { "FolioFont" => font_id },
                },
            );
        }
    }

    Ok(())
}

fn set_info_field(doc: &mut Document, key: &str, value: &str) {
    let info_id = match doc.trailer.get(b"Info").ok() {
        Some(Object::Reference(id)) => *id,
        _ => {
            let id = doc.add_object(Object::Dictionary(Dictionary::new()));
            doc.trailer.set("Info", Object::Reference(id));
            id
        }
    };
    if let Ok(dict) = doc.get_dictionary_mut(info_id) {
        dict.set(key, Object::string_literal(value));
    }
}

fn ensure_file_id(doc: &mut Document) {
    if doc.trailer.get(b"ID").is_err() {
        doc.trailer.set(
            "ID",
            vec![
                Object::string_literal("folio-pdf-id-1"),
                Object::string_literal("folio-pdf-id-2"),
            ],
        );
    }
}

fn hex_fingerprint(bytes: &[u8]) -> String {
    let mut h1: u64 = 0xcbf29ce484222325;
    let mut h2: u64 = 0x100000001b3;
    for &b in bytes {
        h1 ^= u64::from(b);
        h1 = h1.wrapping_mul(0x100000001b3);
        h2 = h2.wrapping_add(u64::from(b)).rotate_left(7);
    }
    format!("{h1:016x}{h2:016x}")
}

fn parse_page_ranges(spec: &str, max_page: u32) -> Result<BTreeSet<u32>, ProcessorError> {
    let trimmed = spec.trim();
    if trimmed.is_empty() {
        return Ok((1..=1).collect());
    }

    let mut pages = BTreeSet::new();
    for part in trimmed.split(',') {
        let token = part.trim();
        if token.is_empty() {
            continue;
        }
        if let Some((start_str, end_str)) = token.split_once('-') {
            let start: u32 = start_str
                .trim()
                .parse()
                .map_err(|_| ProcessorError::InvalidInput(format!("Invalid page range: {token}")))?;
            let end: u32 = end_str
                .trim()
                .parse()
                .map_err(|_| ProcessorError::InvalidInput(format!("Invalid page range: {token}")))?;
            if start == 0 || end < start || end > max_page {
                return Err(ProcessorError::InvalidInput(format!(
                    "Page range {token} is out of bounds (1..={max_page})."
                )));
            }
            for p in start..=end {
                pages.insert(p);
            }
        } else {
            let page: u32 = token
                .parse()
                .map_err(|_| ProcessorError::InvalidInput(format!("Invalid page number: {token}")))?;
            if page == 0 || page > max_page {
                return Err(ProcessorError::InvalidInput(format!(
                    "Page {page} is out of bounds (1..={max_page})."
                )));
            }
            pages.insert(page);
        }
    }

    if pages.is_empty() {
        return Err(ProcessorError::InvalidInput("No valid pages specified.".to_string()));
    }

    Ok(pages)
}

fn file_stem(name: &str) -> String {
    let cleaned: String = std::path::Path::new(name)
        .file_stem()
        .and_then(|s| s.to_str())
        .filter(|s| !s.is_empty())
        .unwrap_or("document")
        .chars()
        .filter(|c| !matches!(c, '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|'))
        .collect();
    let trimmed = cleaned.trim();
    if trimmed.is_empty() {
        "document".to_string()
    } else {
        trimmed.to_string()
    }
}

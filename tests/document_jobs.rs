use app::services::pdf_processor::{
    UploadedInput, add_password, add_stamp, add_watermark, compare_pdfs, compress_pdf,
    convert_files, edit_toc, flatten_pdf, inspect_pdf, merge_pdfs, rotate_pdf, sanitize_pdf,
    sign_pdf, split_pdf, update_metadata, validate_signature,
};
use laravel::testing::prelude::*;
use lopdf::{Document, Object, dictionary};

fn make_sample_pdf(pages: usize) -> Vec<u8> {
    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let mut kids = Vec::new();

    for _ in 0..pages {
        let content_id = doc.add_object(lopdf::Stream::new(dictionary! {}, b"BT ET".to_vec()));
        let page_id = doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => pages_id,
            "MediaBox" => vec![0.into(), 0.into(), 595.into(), 842.into()],
            "Contents" => content_id,
        });
        kids.push(Object::Reference(page_id));
    }

    doc.objects.insert(
        pages_id,
        Object::Dictionary(dictionary! {
            "Type" => "Pages",
            "Kids" => kids,
            "Count" => pages as i64,
        }),
    );
    let catalog_id = doc.add_object(dictionary! {
        "Type" => "Catalog",
        "Pages" => pages_id,
    });
    doc.trailer.set("Root", catalog_id);

    let mut out = Vec::new();
    doc.save_to(&mut out).expect("save sample pdf");
    out
}

#[laravel::test]
async fn pdf_processor_inspects_merges_splits_rotates_and_compresses(_app: Application) -> laravel::Result<()> {
    let pdf_two_pages = UploadedInput {
        name: "a.pdf".to_string(),
        bytes: make_sample_pdf(2),
    };
    let pdf_one_page = UploadedInput {
        name: "b.pdf".to_string(),
        bytes: make_sample_pdf(1),
    };

    let info = inspect_pdf(&pdf_two_pages).expect("inspect pdf");
    assert_eq!(info.summary["page_count"], 2);

    let merged = merge_pdfs(&[pdf_two_pages.clone(), pdf_one_page]).expect("merge pdfs");
    assert_eq!(merged.summary["total_pages"], 3);
    let merged_bytes = merged.output_bytes.expect("merged bytes");

    let split = split_pdf(
        &UploadedInput {
            name: "merged.pdf".to_string(),
            bytes: merged_bytes,
        },
        "1-2",
    )
    .expect("split pdf");
    assert_eq!(split.summary["kept_pages"], 2);

    let rotated = rotate_pdf(&pdf_two_pages, 90).expect("rotate pdf");
    assert_eq!(rotated.summary["rotated_pages"], 2);

    let compressed = compress_pdf(&pdf_two_pages).expect("compress pdf");
    assert!(compressed.output_bytes.is_some());

    let updated = update_metadata(&pdf_two_pages, Some("Folio Doc"), Some("Radhitya"), None, None)
        .expect("update metadata");
    let updated_info = inspect_pdf(&UploadedInput {
        name: "meta.pdf".to_string(),
        bytes: updated.output_bytes.expect("updated bytes"),
    })
    .expect("inspect updated pdf");
    assert_eq!(updated_info.summary["title"], "Folio Doc");
    assert_eq!(updated_info.summary["author"], "Radhitya");

    Ok(())
}

#[laravel::test]
async fn pdf_processor_handles_security_signing_and_review_tools(_app: Application) -> laravel::Result<()> {
    let pdf = UploadedInput {
        name: "doc.pdf".to_string(),
        bytes: make_sample_pdf(2),
    };

    let watermarked = add_watermark(&pdf, Some("CONFIDENTIAL")).expect("watermark");
    assert_eq!(watermarked.summary["watermark"], "CONFIDENTIAL");

    let stamped = add_stamp(&pdf, Some("APPROVED")).expect("stamp");
    assert_eq!(stamped.summary["stamp"], "APPROVED");

    let signed = sign_pdf(&pdf, Some("Radhitya"), "sign-cert", "2026-12-06T00:00:00Z").expect("sign");
    let timestamped = sign_pdf(&pdf, Some("Radhitya"), "timestamp", "2026-12-06T00:00:00Z").expect("timestamp");
    assert!(timestamped.output_bytes.is_some());
    let validation = validate_signature(&UploadedInput {
        name: "signed.pdf".to_string(),
        bytes: signed.output_bytes.expect("signed bytes"),
    })
    .expect("validate");
    assert_eq!(validation.summary["has_pdf_signatures"], true);
    assert_eq!(validation.summary["folio_signer"], "Radhitya");

    let protected = add_password(&pdf, Some("secret123")).expect("encrypt");
    assert_eq!(protected.summary["encrypted"], true);

    let sanitized = sanitize_pdf(&pdf).expect("sanitize");
    assert!(sanitized.output_bytes.is_some());

    let flattened = flatten_pdf(&pdf).expect("flatten");
    assert!(flattened.output_bytes.is_some());

    let toc = edit_toc(&pdf, Some("Intro:1, Chapter 1:2")).expect("edit toc");
    assert_eq!(toc.summary["toc_entries"], 2);

    let diff = compare_pdfs(&[pdf.clone(), pdf.clone()]).expect("compare");
    assert_eq!(diff.summary["added_lines"], 0);

    let multi_png = convert_files(&[pdf], "png").expect("multi page pdf to png zip");
    assert_eq!(multi_png.output_filename.as_deref(), Some("doc.zip"));
    assert_eq!(multi_png.summary["pages_rendered"], 2);
    assert_eq!(multi_png.summary["target_format"], "zip");

    Ok(())
}

#[laravel::test]
async fn document_job_routes_bind_model_and_download_and_delete(app: Application) -> laravel::Result<()> {
    let user = app::models::User::factory().create().await?;

    let job = app::models::DocumentJob::factory().create().await?;
    let path = format!("folio/jobs/{}/test.txt", job.id);
    laravel::storage::put(&path, b"hello folio".as_slice()).await?;
    let mut job = job;
    laravel::model::update!(job {
        output_filename: Some("test.txt".to_string()),
        output_path: Some(path),
    })
    .await?;

    app.get(format!("/jobs/{}", job.id)).acting_as(&user).await.assert_ok();
    app.get(format!("/jobs/{}/download", job.id)).acting_as(&user).await.assert_ok();
    app.delete(format!("/jobs/{}", job.id)).acting_as(&user).await.assert_no_content();
    app.assert_model_missing(&job).await;

    Ok(())
}

#[laravel::test]
async fn post_jobs_endpoint_completes_and_serves_download(app: Application) -> laravel::Result<()> {
    use laravel::http::client::Attachment;

    let user = app::models::User::factory().create().await?;

    let response = app
        .post("/jobs")
        .acting_as(&user)
        .attach("files[]", Attachment::fake_image("photo.png", 32, 32))
        .form([("tool", "convert"), ("target_format", "pdf")])
        .await;

    let status = response.status();
    assert!(status == 200 || status == 202, "unexpected status {status}");
    let body: serde_json::Value = response.json();
    let job_id = body["id"].as_u64().expect("job id");

    let mut final_status = body["status"].as_str().unwrap_or("").to_string();
    for _ in 0..20 {
        if final_status == "completed" || final_status == "failed" {
            break;
        }
        tokio::time::sleep(std::time::Duration::from_millis(50)).await;
        let poll: serde_json::Value = app.get(format!("/jobs/{job_id}")).acting_as(&user).await.assert_ok().json();
        final_status = poll["status"].as_str().unwrap_or("").to_string();
    }

    assert_eq!(final_status, "completed");
    app.get(format!("/jobs/{job_id}/download")).acting_as(&user).await.assert_ok();

    Ok(())
}

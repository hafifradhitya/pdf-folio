use laravel::context::Context;
use laravel::http::{NoContent, UploadedFile};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;

use crate::models::DocumentJob;
use crate::services::pdf_processor::{self, ProcessorError, UploadedInput};

#[laravel::input]
#[validate(anyone)]
pub struct RunToolInput {
    #[validate(required, max_length(64))]
    pub tool: String,
    #[validate(required)]
    pub files: Vec<UploadedFile>,
    #[validate(max_length(128))]
    pub pages: Option<String>,
    pub angle: Option<i64>,
    #[validate(max_length(32))]
    pub target_format: Option<String>,
    #[validate(max_length(255))]
    pub title: Option<String>,
    #[validate(max_length(255))]
    pub author: Option<String>,
    #[validate(max_length(255))]
    pub subject: Option<String>,
    #[validate(max_length(255))]
    pub keywords: Option<String>,
    #[validate(max_length(5000))]
    pub text: Option<String>,
    #[validate(max_length(255))]
    pub password: Option<String>,
    #[validate(max_length(255))]
    pub watermark: Option<String>,
    #[validate(max_length(255))]
    pub signer: Option<String>,
    #[validate(max_length(1000))]
    pub toc: Option<String>,
    pub allow_print: Option<bool>,
    pub allow_copy: Option<bool>,
}

pub async fn show(job: DocumentJob) -> Json<DocumentJob> {
    Json(job)
}

pub async fn store(Valid(input): Valid<RunToolInput>) -> laravel::Result<Response> {
    let RunToolInput {
        tool,
        files,
        pages,
        angle,
        target_format,
        title,
        author,
        subject,
        keywords,
        text,
        password,
        watermark,
        signer,
        toc,
        allow_print,
        allow_copy,
    } = input;

    let mut inputs = Vec::with_capacity(files.len());
    let mut names = Vec::with_capacity(files.len());
    let mut total_bytes: i64 = 0;

    for file in files {
        let name = file.client_name().to_string();
        let bytes = file.bytes().await?;
        total_bytes += bytes.len() as i64;
        names.push(name.clone());
        inputs.push(UploadedInput { name, bytes });
    }

    let original_names = names.join(", ");
    let expires_at = laravel::now() + 1.hours();

    let mut job = create!(DocumentJob {
        tool: tool.clone(),
        status: "processing".to_string(),
        original_names,
        output_filename: None,
        output_path: None,
        input_bytes: total_bytes,
        output_bytes: None,
        result_summary: None,
        error_message: None,
        expires_at: Some(expires_at),
    })
    .await?;

    let is_heavy_pdf_render = tool == "convert"
        && matches!(
            target_format.as_deref().map(str::to_ascii_lowercase).as_deref(),
            Some("png" | "jpg" | "jpeg" | "webp")
        )
        && inputs
            .iter()
            .any(|i| i.bytes.starts_with(b"%PDF-") || i.name.to_ascii_lowercase().ends_with(".pdf"));

    let now_str = laravel::now().to_string();

    if !is_heavy_pdf_render {
        let tool_owned = tool.clone();
        let allow_print_flag = allow_print.unwrap_or(true);
        let allow_copy_flag = allow_copy.unwrap_or(true);
        let now_owned = now_str.clone();
        let outcome = tokio::task::spawn_blocking(move || {
            run_processor(
                &tool_owned,
                &inputs,
                pages.as_deref(),
                angle,
                target_format.as_deref(),
                title.as_deref(),
                author.as_deref(),
                subject.as_deref(),
                keywords.as_deref(),
                text.as_deref(),
                password.as_deref(),
                watermark.as_deref(),
                signer.as_deref(),
                toc.as_deref(),
                allow_print_flag,
                allow_copy_flag,
                &now_owned,
            )
        })
        .await
        .map_err(|err| laravel::Error::msg(format!("Processing task panicked: {err}")))?;

        return match outcome {
            Ok(result) => {
                let mut output_path = None;
                let mut output_bytes = None;

                if let (Some(filename), Some(bytes)) = (&result.output_filename, result.output_bytes) {
                    let stored_path = format!("folio/jobs/{}/{filename}", job.id);
                    output_bytes = Some(bytes.len() as i64);
                    storage::put(&stored_path, bytes).await?;
                    output_path = Some(stored_path);
                }

                update!(job {
                    status: "completed".to_string(),
                    output_filename: result.output_filename,
                    output_path,
                    output_bytes,
                    result_summary: Some(result.summary.to_string()),
                })
                .await?;

                Ok(Json(job).into_response())
            }
            Err(err) => {
                update!(job {
                    status: "failed".to_string(),
                    error_message: Some(err.to_string()),
                })
                .await?;

                Ok((StatusCode::UNPROCESSABLE_ENTITY, Json(job)).into_response())
            }
        };
    }

    let initial_response = job.clone();
    let tool_owned = tool.clone();
    let allow_print_flag = allow_print.unwrap_or(true);
    let allow_copy_flag = allow_copy.unwrap_or(true);
    let context = Context::current();

    let background_future = async move {
        let outcome = tokio::task::spawn_blocking(move || {
            run_processor(
                &tool_owned,
                &inputs,
                pages.as_deref(),
                angle,
                target_format.as_deref(),
                title.as_deref(),
                author.as_deref(),
                subject.as_deref(),
                keywords.as_deref(),
                text.as_deref(),
                password.as_deref(),
                watermark.as_deref(),
                signer.as_deref(),
                toc.as_deref(),
                allow_print_flag,
                allow_copy_flag,
                &now_str,
            )
        })
        .await;

        match outcome {
            Ok(Ok(result)) => {
                let mut output_path = None;
                let mut output_bytes = None;

                if let (Some(filename), Some(bytes)) = (&result.output_filename, result.output_bytes) {
                    let stored_path = format!("folio/jobs/{}/{filename}", job.id);
                    output_bytes = Some(bytes.len() as i64);
                    if let Err(err) = storage::put(&stored_path, bytes).await {
                        let _ = update!(job {
                            status: "failed".to_string(),
                            error_message: Some(format!("Failed to save output file: {err}")),
                        })
                        .await;
                        return;
                    }
                    output_path = Some(stored_path);
                }

                let _ = update!(job {
                    status: "completed".to_string(),
                    output_filename: result.output_filename,
                    output_path,
                    output_bytes,
                    result_summary: Some(result.summary.to_string()),
                })
                .await;
            }
            Ok(Err(err)) => {
                let _ = update!(job {
                    status: "failed".to_string(),
                    error_message: Some(err.to_string()),
                })
                .await;
            }
            Err(err) => {
                let _ = update!(job {
                    status: "failed".to_string(),
                    error_message: Some(format!("Processing task panicked: {err}")),
                })
                .await;
            }
        }
    };

    if let Some(ctx) = context {
        tokio::spawn(ctx.scope(background_future));
    } else {
        tokio::spawn(background_future);
    }

    Ok((StatusCode::ACCEPTED, Json(initial_response)).into_response())
}

pub async fn destroy(job: DocumentJob) -> laravel::Result<NoContent> {
    if let Some(path) = &job.output_path {
        let _ = storage::delete(path).await;
    }
    job.delete().await?;

    Ok(NoContent)
}

#[allow(clippy::too_many_arguments)]
fn run_processor(
    tool: &str,
    inputs: &[UploadedInput],
    pages: Option<&str>,
    angle: Option<i64>,
    target_format: Option<&str>,
    title: Option<&str>,
    author: Option<&str>,
    subject: Option<&str>,
    keywords: Option<&str>,
    text: Option<&str>,
    password: Option<&str>,
    watermark: Option<&str>,
    signer: Option<&str>,
    toc: Option<&str>,
    allow_print: bool,
    allow_copy: bool,
    timestamp_str: &str,
) -> Result<pdf_processor::ProcessResult, ProcessorError> {
    match tool {
        "pdf-text-editor" => pdf_processor::edit_pdf_text(&inputs[0], text),
        "merge" => pdf_processor::merge_pdfs(inputs),
        "split" => pdf_processor::split_pdf(&inputs[0], pages.unwrap_or("1")),
        "rotate" => pdf_processor::rotate_pdf(&inputs[0], angle.unwrap_or(90)),
        "compare" => pdf_processor::compare_pdfs(inputs),
        "compress" => pdf_processor::compress_pdf(&inputs[0]),
        "convert" => pdf_processor::convert_files(inputs, target_format.unwrap_or("pdf")),
        "ocr" => pdf_processor::ocr_cleanup(inputs),
        "redact" => pdf_processor::redact_pdf(&inputs[0], keywords),
        "multi-tool" => pdf_processor::multi_tool_pipeline(&inputs[0], angle, watermark),
        "sign-cert" | "timestamp" | "sign" | "shared-signing" => {
            pdf_processor::sign_pdf(&inputs[0], signer, tool, timestamp_str)
        }
        "add-password" => pdf_processor::add_password(&inputs[0], password),
        "add-watermark" => pdf_processor::add_watermark(&inputs[0], watermark),
        "add-stamp" => pdf_processor::add_stamp(&inputs[0], watermark),
        "sanitize" => pdf_processor::sanitize_pdf(&inputs[0]),
        "flatten" => pdf_processor::flatten_pdf(&inputs[0]),
        "unlock-forms" => pdf_processor::unlock_forms(&inputs[0]),
        "change-permissions" => pdf_processor::change_permissions(&inputs[0], password, allow_print, allow_copy),
        "get-info" => pdf_processor::inspect_pdf(&inputs[0]),
        "validate-signature" => pdf_processor::validate_signature(&inputs[0]),
        "change-metadata" => pdf_processor::update_metadata(&inputs[0], title, author, subject, keywords),
        "edit-toc" => pdf_processor::edit_toc(&inputs[0], toc),
        _ => Err(ProcessorError::InvalidInput(format!(
            "Unsupported tool: '{tool}'."
        ))),
    }
}

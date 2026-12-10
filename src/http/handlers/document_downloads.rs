use laravel::storage::{self, FileResponse};

use crate::models::DocumentJob;

pub async fn show(job: DocumentJob) -> laravel::Result<FileResponse> {
    let Some(path) = job.output_path else {
        return Err(laravel::abort(404));
    };
    let filename = job
        .output_filename
        .unwrap_or_else(|| "folio-output.pdf".to_string());

    Ok(storage::download(&path)?.name(&filename))
}

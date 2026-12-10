use laravel::storage;

use crate::models::DocumentJob;

pub async fn run() -> laravel::Result<usize> {
    let now = laravel::now();
    let expired = DocumentJob::query()
        .filter(DocumentJob::expires_at.is_not_null() & DocumentJob::expires_at.le(now))
        .get()
        .await?;

    let count = expired.len();
    for job in expired {
        if let Some(path) = &job.output_path {
            let _ = storage::delete(path).await;
        }
        job.delete().await?;
    }

    Ok(count)
}

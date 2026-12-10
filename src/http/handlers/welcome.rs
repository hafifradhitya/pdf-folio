use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::DocumentJob;

async fn render_workspace(initial_mode: &str, initial_tool: Option<String>) -> laravel::Result<Page> {
    let recent_jobs = DocumentJob::query()
        .order_by(DocumentJob::id.desc())
        .limit(15)
        .get()
        .await?;

    Ok(inertia::render(
        "Welcome",
        props! {
            recent_jobs,
            initial_mode,
            initial_tool,
        },
    ))
}

pub async fn landing() -> laravel::Result<Page> {
    Ok(inertia::render("Landing", props! {}))
}

pub async fn philosophy() -> laravel::Result<Page> {
    Ok(inertia::render("Philosophy", props! {}))
}

pub async fn roadmap() -> laravel::Result<Page> {
    Ok(inertia::render("Roadmap", props! {}))
}

pub async fn download() -> laravel::Result<Page> {
    Ok(inertia::render("Download", props! {}))
}

pub async fn docs() -> laravel::Result<Page> {
    Ok(inertia::render(
        "Docs",
        props! {
            slug => "01-what-is-folio",
        },
    ))
}

pub async fn doc_page(Params(slug): Params<String>) -> laravel::Result<Page> {
    Ok(inertia::render("Docs", props! { slug }))
}

pub async fn blog() -> laravel::Result<Page> {
    let slug: Option<String> = None;
    Ok(inertia::render("Blog", props! { slug }))
}

pub async fn blog_post(Params(slug): Params<String>) -> laravel::Result<Page> {
    let slug = Some(slug);
    Ok(inertia::render("Blog", props! { slug }))
}

#[laravel::auth::page(home)]
pub async fn show() -> laravel::Result<Page> {
    render_workspace("workspace", None).await
}

pub async fn reader() -> laravel::Result<Page> {
    render_workspace("reader", None).await
}

pub async fn history() -> laravel::Result<Page> {
    render_workspace("history", None).await
}

pub async fn tool(Params(tool): Params<String>) -> laravel::Result<Page> {
    render_workspace("workspace", Some(tool)).await
}

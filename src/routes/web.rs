use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{auth, document_downloads, document_jobs, social, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::landing);
    route.get("/philosophy", welcome::philosophy);
    route.get("/roadmap", welcome::roadmap);
    route.get("/download", welcome::download);
    route.get("/docs", welcome::docs);
    route.get("/docs/{slug}", welcome::doc_page);
    route.get("/blog", welcome::blog);
    route.get("/blog/{slug}", welcome::blog_post);

    route.middleware(laravel::auth::RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
        route.get("/auth/{provider}/redirect", social::redirect);
        route.get("/auth/{provider}/callback", social::callback);
    });

    route.post("/logout", auth::logout);

    route.middleware(laravel::auth::Authenticate).group(|route| {
        route.get("/studio", welcome::show);
        route.get("/reader", welcome::reader);
        route.get("/history", welcome::history);
        route.get("/tools/{tool}", welcome::tool);

        route.post("/jobs", document_jobs::store);
        route.get("/jobs/{document_job}", document_jobs::show);
        route.get("/jobs/{document_job}/download", document_downloads::show);
        route.delete("/jobs/{document_job}", document_jobs::destroy);
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}

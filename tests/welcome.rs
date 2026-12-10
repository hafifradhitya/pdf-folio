use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_welcome_page_renders(app: Application) -> laravel::Result<()> {
    app.get("/").await.assert_ok();
    app.get("/philosophy").await.assert_ok();
    app.get("/roadmap").await.assert_ok();
    app.get("/download").await.assert_ok();
    app.get("/docs").await.assert_ok();
    app.get("/docs/01-what-is-folio").await.assert_ok();
    app.get("/blog").await.assert_ok();

    // Guests must log in before accessing Studio
    app.get("/studio").await.assert_redirect_to("/login");
    app.get("/reader").await.assert_redirect_to("/login");
    app.get("/history").await.assert_redirect_to("/login");
    app.get("/tools/merge").await.assert_redirect_to("/login");

    // Authenticated users can access Studio
    let user = User::factory().create().await?;
    app.get("/studio").acting_as(&user).await.assert_ok();
    app.get("/reader").acting_as(&user).await.assert_ok();
    app.get("/history").acting_as(&user).await.assert_ok();
    app.get("/tools/merge").acting_as(&user).await.assert_ok();

    Ok(())
}

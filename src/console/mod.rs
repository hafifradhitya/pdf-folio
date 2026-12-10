mod inspire;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule
        .call(async || crate::actions::cleanup_expired_jobs::run().await.map(|_| ()))
        .every_fifteen_minutes();
}

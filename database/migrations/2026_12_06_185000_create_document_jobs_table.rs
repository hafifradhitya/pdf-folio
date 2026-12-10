use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("document_jobs", |table| {
            table.id();
            table.string("tool");
            table.string("status").default("completed");
            table.text("original_names");
            table.string("output_filename").nullable();
            table.string("output_path").nullable();
            table.big_integer("input_bytes").default(0);
            table.big_integer("output_bytes").nullable();
            table.text("result_summary").nullable();
            table.text("error_message").nullable();
            table.timestamp("expires_at").nullable();
            table.timestamps();

            table.index(["status", "expires_at"]);
        })
        .await
}

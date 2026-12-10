use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct DocumentJob {
    pub id: u64,
    pub tool: String,
    #[default]
    pub status: String,
    pub original_names: String,
    pub output_filename: Option<String>,
    pub output_path: Option<String>,
    #[default]
    pub input_bytes: i64,
    pub output_bytes: Option<i64>,
    pub result_summary: Option<String>,
    pub error_message: Option<String>,
    pub expires_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(DocumentJob)]
pub struct DocumentJobFactory;

impl DocumentJobFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<DocumentJob> {
        create!(DocumentJob {
            tool: fake.word().to_string(),
            status: "completed".to_string(),
            original_names: "sample.pdf".to_string(),
            output_filename: Some("output.pdf".to_string()),
            output_path: None,
            input_bytes: 1024,
            output_bytes: Some(512),
            result_summary: None,
            error_message: None,
            expires_at: None,
        })
    }
}

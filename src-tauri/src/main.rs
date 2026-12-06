use tauri::{WebviewUrl, WebviewWindowBuilder};

fn main() {
    let app_config: serde_json::Value =
        serde_json::from_str(include_str!("../generated_app.json"))
            .expect("generated_app.json must be valid JSON");
    let app_name = app_config["app"]["name"]
        .as_str()
        .unwrap_or("WEBAPP")
        .to_string();
    let website = app_config["app"]["websiteUrl"]
        .as_str()
        .expect("app.websiteUrl is required");
    let url = website.parse::<url::Url>()
        .expect("app.websiteUrl must be a valid URL");

    tauri::Builder::default()
        .setup(move |app| {
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url.clone()))
                .title(&app_name)
                .inner_size(1200.0, 800.0)
                .min_inner_size(360.0, 560.0)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running WEBAPP");
}

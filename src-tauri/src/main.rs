fn main() {
    // The main window (title, URL, size) is declared in the generated tauri.conf.json.
    // Do not create a second "main" window here: duplicate labels fail at startup.
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running WEBAPP");
}

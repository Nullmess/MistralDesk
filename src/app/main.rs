use std::sync::atomic::{AtomicUsize, Ordering};
use tauri::webview::NewWindowResponse;
use tauri::{Url, WebviewUrl, WebviewWindowBuilder};

const APP_URL: &str = "https://chat.mistral.ai/chat";
const USER_AGENT: &str = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";

static POPUP_COUNT: AtomicUsize = AtomicUsize::new(0);

fn is_internal(url: &Url) -> bool {
    url.scheme() == "https"
        && url
            .host_str()
            .is_some_and(|host| host == "mistral.ai" || host.ends_with(".mistral.ai"))
}

fn open_external(url: &Url) {
    if matches!(url.scheme(), "http" | "https") {
        if let Err(error) = tauri_plugin_opener::open_url(url.as_str(), None::<&str>) {
            eprintln!("Impossible d'ouvrir le lien externe {error}");
        }
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let popup_handle = app.handle().clone();

            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(APP_URL.parse()?))
                .title("MistralDesk")
                .inner_size(1270.0, 890.0)
                .user_agent(USER_AGENT)
                .initialization_script(include_str!("shortcuts.js"))
                .on_navigation(|url| {
                    if is_internal(url) {
                        return true;
                    }
                    open_external(url);
                    false
                })
                .on_new_window(move |url, features| {
                    if !is_internal(&url) {
                        open_external(&url);
                        return NewWindowResponse::Deny;
                    }
                    let id = POPUP_COUNT.fetch_add(1, Ordering::Relaxed);
                    match WebviewWindowBuilder::new(
                        &popup_handle,
                        format!("popup-{id}"),
                        WebviewUrl::External("about:blank".parse().expect("URL invalide")),
                    )
                    .window_features(features)
                    .title("MistralDesk")
                    .build()
                    {
                        Ok(window) => NewWindowResponse::Create { window },
                        Err(_) => NewWindowResponse::Deny,
                    }
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running MistralDesk");
}

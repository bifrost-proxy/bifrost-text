#[cfg(any(windows, test))]
mod bridge;
#[cfg(any(windows, test))]
mod export;
#[cfg(windows)]
mod host;
#[cfg(any(windows, test))]
mod menu;
#[cfg(windows)]
mod native_menu;
#[cfg(windows)]
mod picker;
#[cfg(test)]
mod tests;
#[cfg(windows)]
mod titlebar;

#[cfg(windows)]
fn main() -> Result<(), Box<dyn std::error::Error>> {
    if std::env::args_os()
        .nth(1)
        .is_some_and(|arg| arg == "--version")
    {
        println!("Bdoc {}", include_str!("../../../VERSION").trim());
        return Ok(());
    }
    host::run()
}

#[cfg(not(windows))]
fn main() {
    eprintln!("This desktop host requires Windows and Microsoft Edge WebView2.");
    std::process::exit(1)
}

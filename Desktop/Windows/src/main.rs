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
    host::run()
}

#[cfg(not(windows))]
fn main() {
    eprintln!("This desktop host requires Windows and Microsoft Edge WebView2.");
    std::process::exit(1)
}

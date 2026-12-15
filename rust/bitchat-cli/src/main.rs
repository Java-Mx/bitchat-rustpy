fn main() {
    let code = bitchat_cli::run_cli(std::env::args());
    std::process::exit(code);
}

use std::env;
use std::fs;
use std::path::PathBuf;
use std::process::Command;

fn main() {
    println!("cargo:rerun-if-changed=bitchat-fw-helper.manifest");
    let target_os = env::var("CARGO_CFG_TARGET_OS").unwrap_or_default();
    let target_env = env::var("CARGO_CFG_TARGET_ENV").unwrap_or_default();

    if target_os != "windows" {
        return;
    }

    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR").unwrap_or_default());
    let manifest_path = manifest_dir.join("bitchat-fw-helper.manifest");

    // Embed the requireAdministrator UAC manifest ONLY into the `bitchat-fw-helper`
    // binary (never into unit-test binaries, so `cargo test` runs unelevated).
    if target_env == "msvc" {
        println!("cargo:rustc-link-arg-bin=bitchat-fw-helper=/MANIFEST:EMBED");
        println!(
            "cargo:rustc-link-arg-bin=bitchat-fw-helper=/MANIFESTINPUT:{}",
            manifest_path.display()
        );
        println!(
            "cargo:rustc-link-arg-bin=bitchat-fw-helper=/MANIFESTUAC:level='requireAdministrator' uiAccess='false'"
        );
    } else if target_env == "gnu" {
        let out_dir = PathBuf::from(env::var("OUT_DIR").unwrap_or_default());
        let rc_path = out_dir.join("bitchat-fw-helper-manifest.rc");
        let obj_path = out_dir.join("bitchat-fw-helper-manifest.o");
        let escaped = manifest_path.to_string_lossy().replace('\\', "/");
        let rc_content = format!("1 24 \"{}\"\n", escaped);
        if fs::write(&rc_path, rc_content).is_ok() {
            let status = Command::new("windres")
                .args([
                    "-O",
                    "coff",
                    "-i",
                    &rc_path.to_string_lossy(),
                    "-o",
                    &obj_path.to_string_lossy(),
                ])
                .status();
            if let Ok(st) = status {
                if st.success() && obj_path.is_file() {
                    println!(
                        "cargo:rustc-link-arg-bin=bitchat-fw-helper={}",
                        obj_path.display()
                    );
                }
            }
        }
    }
}

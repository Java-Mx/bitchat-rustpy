class Bitchat < Formula
  desc "Decentralized, end-to-end encrypted P2P mesh chat over BLE and LAN (Native Rust)"
  homepage "https://java-mx.github.io/bitchat-rustpy/"
  url "https://github.com/Java-Mx/bitchat-rustpy/archive/refs/tags/v0.7.0.tar.gz"
  license "MIT"
  version "0.7.0"

  depends_on "rust" => :build

  def install
    system "cargo", "install", "--locked", "--path", "rust/bitchat-cli", "--root", prefix
  end

  test do
    assert_match "bitchat 0.7.0", shell_output("#{bin}/bitchat --version")
  end
end

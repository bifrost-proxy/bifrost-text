# CI and Release

Pull requests, pushes to main and manual runs build and smoke-test the real
macOS arm64 and Windows x64 ZIPs. The workflow sets `BIFROST_TEXT_CI_ASSETS=1`
itself. No repository variable is required. Download `verified-packages` from
the run to get both ZIPs, LICENSE, NOTICE and SHA256SUMS.txt.

To test packaging without publishing, use **Run workflow** on main.
Only a pushed tag matching `v` plus the contents of `VERSION` on a commit
in main's history can publish. The release job checks the downloaded
artifacts, creates a draft and verifies the uploaded files before publishing.
An existing release is never overwritten.

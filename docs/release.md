# Release process

GitHub tags use `vMAJOR.MINOR.PATCH`; Stream Deck manifests use `MAJOR.MINOR.PATCH.0`.

1. Update the manifest version (only when releasing a new version), commit it and push to main.
2. Check the tests on main, optionally run the workflow manually to validate and package the plugin, and confirm physical Stream Deck operation.
3. Tag the tested commit and push the tag:

```bash
git switch main
git pull --ff-only origin main
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

The workflow runs tests, verifies the tag/manifest match, validates and packages the plugin using the official Elgato CLI on macOS, then creates a GitHub Release with the installer and SHA256 checksum. A failed check prevents publication. Existing releases are not overwritten.

Ordinary pushes to main and pull requests run only the tests on Ubuntu. To validate and build an installer without publishing a release, open Actions > CI and release > Run workflow and select the desired branch. Tag pushes run tests, packaging and release publication. Manual runs never publish a release. The Elgato CLI is pinned to version 1.10.6 and GitHub Actions are pinned to full commit SHAs. Review and test updates before changing these pins. Transitive npm dependencies and runner images are not fully locked. The release job uses the built-in GITHUB_TOKEN; no separate secret is necessary.

The repository's visibility does not change. Marketplace submission is separate.

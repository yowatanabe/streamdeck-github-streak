# Release process

GitHub tags use `vMAJOR.MINOR.PATCH`; Stream Deck manifests use `MAJOR.MINOR.PATCH.0`.

1. Update the manifest version (only when releasing a new version), commit it and push to main.
2. Check the CI and release workflow on main and confirm physical Stream Deck operation.
3. Tag the tested commit and push the tag:

```bash
git switch main
git pull --ff-only origin main
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

The workflow runs tests, verifies the tag/manifest match, validates and packages the plugin using the official Elgato CLI on macOS, then creates a GitHub Release with the installer and SHA256 checksum. A failed check prevents publication. Existing releases are not overwritten.

For ordinary pushes to main and pull requests, the workflow builds an installer artifact but does not publish a release. The CLI is currently installed at latest; validation rules or CLI changes may require maintenance. The release job uses the built-in GITHUB_TOKEN; no separate secret is necessary.

The repository's visibility does not change. Marketplace submission is separate.

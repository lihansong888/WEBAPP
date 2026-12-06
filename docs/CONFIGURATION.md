# App configuration

Use the WEBAPP Builder page to enter the website URL, app name, application ID, version, icon and target platforms. The builder generates an `app.json` file.

Place the generated file at `config/app.json` in this repository before running the platform build workflows.

- `app.websiteUrl`: the website the packaged app opens.
- `app.name`: displayed app name.
- `app.identifier`: unique reverse-DNS application ID.
- `branding.icon`: PNG icon at `assets/icon.png`.
- `platforms`: enabled build targets.

The example values in the repository are placeholders, not a real app identity. Signing keys must remain in GitHub Actions secrets and must never be put in `app.json`.

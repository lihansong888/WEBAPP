# App configuration

Edit \`config/app.json\` before making a real app build.

- \`app.name\`: the displayed app name.
- \`app.version\`: a numeric version such as \`1.0.0\`.
- \`app.websiteUrl\`: the website that the app opens. Use its full HTTPS URL.
- \`app.identifier\`: a unique reverse-DNS ID, such as \`com.example.myapp\`.
- \`branding.icon\`: optional PNG icon path. Put the file in the repository at that path.
- \`branding.splashColor\`: splash-screen color in \`#RRGGBB\` format.
- \`platforms\`: turn target platforms on or off.

The committed values are examples, not a real website or a unique app identity. The example icon is used when no custom icon file is present. Keep signing keys in GitHub Actions secrets, never in this file.

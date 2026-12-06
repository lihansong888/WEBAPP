# Android signing in GitHub Actions

The Android workflow always builds a debug APK for testing. Release APK/AAB signing is enabled automatically when all four repository Actions secrets exist:

- \`ANDROID_KEYSTORE_BASE64\`: the complete upload/release keystore encoded as one base64 string.
- \`ANDROID_KEYSTORE_PASSWORD\`: keystore password.
- \`ANDROID_KEY_ALIAS\`: key alias.
- \`ANDROID_KEY_PASSWORD\`: key password.

Create these under **Settings → Secrets and variables → Actions → Repository secrets**. Keep the keystore and passwords out of the repository. The workflow decodes the keystore only on the temporary GitHub runner and does not send it to any application server.

If the secrets are absent, the workflow still produces a test-installable debug APK, plus unsigned release outputs. Unsigned release APK/AAB files are not suitable for distribution or Play Console upload.

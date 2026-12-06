# iOS device IPA signing

The iOS Simulator workflow does not need Apple signing credentials. A real-device IPA requires an Apple Distribution certificate and an Ad Hoc provisioning profile that matches the app's bundle identifier and includes the test devices' UDIDs.

To enable the optional device IPA workflow:

1. Create/export an Apple Distribution certificate as a password-protected `.p12` file.
2. Create an Ad Hoc provisioning profile for the bundle identifier in `config/app.json`. Include the devices that should be able to install the IPA.
3. Add these repository Actions secrets under **Settings → Secrets and variables → Actions → Repository secrets**:
   - `IOS_CERTIFICATE_P12_BASE64`: base64-encoded `.p12` file.
   - `IOS_CERTIFICATE_PASSWORD`: the `.p12` export password.
   - `IOS_PROVISIONING_PROFILE_BASE64`: base64-encoded `.mobileprovision` file.
   - `IOS_TEAM_ID`: Apple Developer Team ID.
4. Add the repository Actions variable `IOS_DEVICE_BUILD_ENABLED` with value `true`.
5. Run **Build iOS Device IPA** from the Actions tab, or push a change to the workflow's configured paths.

The workflow installs signing material only on the temporary GitHub-hosted macOS runner, archives the iOS app, exports an Ad Hoc IPA, uploads it as a 14-day artifact, and removes the temporary keychain and certificate files. The IPA can only be installed on devices included in the provisioning profile. No Apple credentials are required for the simulator build.

Do not commit certificates, provisioning profiles, passwords, or private keys to the repository.
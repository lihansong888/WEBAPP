import fs from "node:fs";
import path from "node:path";

const input = process.argv[2] ?? "config/app.json";
const output = process.argv[3] ?? "webox.toml";
const cfg = JSON.parse(fs.readFileSync(input, "utf8"));
const app = cfg.app ?? {};
const brand = cfg.branding ?? {};
const website = new URL(app.websiteUrl);
if (!["https:", "http:"].includes(website.protocol)) throw new Error("websiteUrl must use HTTP(S)");
// Use the URL as entered: appending "/" would break addresses such as /page/index.html.
if (website.protocol !== "https:") throw new Error("Android and HarmonyOS builds require an https:// website URL");
const base = website.href;
const origin = website.origin;
const q = (value) => JSON.stringify(String(value));
const identifier = app.identifier;
if (!/^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*){2,}$/.test(identifier)) {
  throw new Error("app.identifier must be a reverse-DNS application ID with at least three segments");
}
const version = String(app.version ?? "1.0.0");
const versionCode = Number(version.split(".").slice(0, 3).reduce((n, part, i) => n + Number(part || 0) * [10000, 100, 1][i], 0));
const theme = /^#[0-9a-fA-F]{6}$/.test(brand.splashColor ?? "") ? brand.splashColor : "#2563EB";
const toml = `[app]
name = ${q(app.name)}
android_application_id = ${q(identifier)}
ios_bundle_id = ${q(identifier)}
version_name = ${q(version)}
android_version_code = ${versionCode}
ios_build_number = ${q(String(versionCode))}

[brand]
icon = ${q(brand.icon || "template/example-icon.png")}
theme_color = ${q(theme)}
launch_background = ${q(/^#[0-9a-fA-F]{6}$/.test(brand.splashColor ?? "") ? brand.splashColor : "#F8FAFC")}

[privacy]
terms_url = ${q(new URL("terms", base).href)}
policy_url = ${q(new URL("privacy", base).href)}
zh_text = "template/privacy_zh.txt"
en_text = "template/privacy_en.txt"

[debug]
# Debug packages are what users install without signing keys, so they must open the real site.
base_url = ${q(base)}
trusted_origin = ${q(origin)}
http_base_url = "http://10.0.2.2:8080/"
http_trusted_origin = "http://10.0.2.2:8080"

[ios]
base_url = ${q(base)}
trusted_origin = ${q(origin)}
app_store_id = "0000000000"

[harmony]
base_url = ${q(base)}
trusted_origin = ${q(origin)}
update_url = ${q(new URL("harmony/update.json", base).href)}
store_url = "appmarket://details?id=${identifier}"

[android.channels.official]
base_url = ${q(base)}
trusted_origin = ${q(origin)}
update_mode = "apk"
update_url = ${q(new URL("android/update.json", base).href)}
`;
fs.writeFileSync(output, toml);
console.log(`Generated ${output} for ${app.name} (${identifier})`);

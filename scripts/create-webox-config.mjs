import fs from "node:fs";
import path from "node:path";

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  throw new Error("Usage: node scripts/create-webox-config.mjs <app.json> <webox.toml>");
}
const config = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const app = config.app ?? {};
const brand = config.branding ?? {};
const website = new URL(app.websiteUrl);
if (!["https:", "http:"].includes(website.protocol)) {
  throw new Error("websiteUrl must use HTTP or HTTPS");
}
const origin = website.origin;
const baseUrl = website.href.endsWith("/") ? website.href : website.href + "/";
const version = String(app.version ?? "1.0.0");
const parts = version.split(".");
const versionCode = Math.max(1, Number(parts[0] ?? 1) * 10000 + Number(parts[1] ?? 0) * 100 + Number(parts[2] ?? 0));
if (!Number.isSafeInteger(versionCode)) throw new Error("Version cannot be converted to Android versionCode");
const quote = value => '"' + String(value).replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n").replaceAll("\r", "\\r") + '"';
const name = app.name || "Web App";
const identifier = app.identifier || "com.example.webapp";
const color = brand.splashColor || "#ffffff";
const terms = app.termsUrl || new URL("/terms", origin).href;
const policy = app.policyUrl || new URL("/privacy", origin).href;
const lines = [
  "# Generated from config/app.json. Do not edit by hand.",
  "[app]",
  `name = ${quote(name)}`,
  `android_application_id = ${quote(identifier)}`,
  `ios_bundle_id = ${quote(identifier)}`,
  `version_name = ${quote(version)}`,
  `android_version_code = ${versionCode}`,
  `ios_build_number = ${quote(versionCode)}`,
  "",
  "[brand]",
  'icon = "template/example-icon.png"',
  `theme_color = ${quote(color)}`,
  `launch_background = ${quote(color)}`,
  "",
  "[privacy]",
  `terms_url = ${quote(terms)}`,
  `policy_url = ${quote(policy)}`,
  'zh_text = "template/privacy_zh.txt"',
  'en_text = "template/privacy_en.txt"',
  "",
  "[debug]",
  'base_url = "https://webox.test/assets/test.html"',
  'trusted_origin = "https://webox.test"',
  'http_base_url = "http://10.0.2.2:8080/"',
  'http_trusted_origin = "http://10.0.2.2:8080"',
  "",
  "[ios]",
  `base_url = ${quote(baseUrl)}`,
  `trusted_origin = ${quote(origin)}`,
  'app_store_id = "0000000000"',
  "",
  "[harmony]",
  `base_url = ${quote(baseUrl)}`,
  `trusted_origin = ${quote(origin)}`,
  `update_url = ${quote(new URL("/harmony/update.json", origin).href)}`,
  `store_url = ${quote("appmarket://details?id=" + identifier)}`,
  "",
  "[android.channels.official]",
  `base_url = ${quote(baseUrl)}`,
  `trusted_origin = ${quote(origin)}`,
  'update_mode = "apk"',
  `update_url = ${quote(new URL("/android/update.json", origin).href)}`,
  ""
];
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, lines.join("\n"));
console.log(`Generated ${outputPath} for ${name} (${identifier})`);

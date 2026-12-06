import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const repoRoot = process.cwd();
const configPath = path.resolve(repoRoot, process.argv[2] ?? "config/app.example.json");
const weboxRoot = path.resolve(repoRoot, process.argv[3] ?? "webox");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

const app = config.app ?? {};
const brand = config.branding ?? {};
const website = new URL(app.websiteUrl);
if (!["https:", "http:"].includes(website.protocol)) throw new Error("app.websiteUrl must use HTTPS or HTTP");
if (website.protocol !== "https:") throw new Error("Release Webox builds require an HTTPS websiteUrl");

const identifier = app.identifier ?? "com.example.webapp";
const version = app.version ?? "1.0.0";
const versionParts = version.split(".").map(Number);
if (!/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/.test(identifier)) {
  throw new Error("app.identifier must be a reverse-DNS application identifier");
}
if (!/^\d+(?:\.\d+){0,2}$/.test(version)) throw new Error("app.version must contain one to three numeric components");
const versionCode = versionParts.reduce((value, part, index) => value + part * [10000, 100, 1][index], 0);
const baseUrl = website.href.endsWith("/") ? website.href : website.href + "/";
const origin = website.origin;
const quote = value => JSON.stringify(String(value));
const color = value => /^#[0-9a-fA-F]{6}$/.test(value ?? "") ? value : "#2563EB";
const splash = color(brand.splashColor);
const iconSource = path.resolve(weboxRoot, "template/example-icon.png");
const zhSource = path.resolve(weboxRoot, "template/privacy_zh.txt");
const enSource = path.resolve(weboxRoot, "template/privacy_en.txt");
for (const file of [iconSource, zhSource, enSource]) {
  if (!fs.existsSync(file)) throw new Error("Required Webox template file missing: " + file);
}

const termsUrl = app.termsUrl ?? new URL("terms", baseUrl).href;
const policyUrl = app.privacyUrl ?? new URL("privacy", baseUrl).href;
const updateUrl = new URL("android/update.json", baseUrl).href;
const harmonyUpdateUrl = new URL("harmony/update.json", baseUrl).href;
const appStoreId = app.appStoreId ?? "0000000000";

const toml = [
  "[app]",
  "name = " + quote(app.name ?? "My Web App"),
  "android_application_id = " + quote(identifier),
  "ios_bundle_id = " + quote(identifier),
  "version_name = " + quote(version),
  "android_version_code = " + versionCode,
  "ios_build_number = " + quote(String(versionCode)),
  "",
  "[brand]",
  'icon = "template/app-icon.png"',
  "theme_color = " + quote(color(brand.themeColor)),
  "launch_background = " + quote(splash),
  "",
  "[privacy]",
  "terms_url = " + quote(termsUrl),
  "policy_url = " + quote(policyUrl),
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
  "base_url = " + quote(baseUrl),
  "trusted_origin = " + quote(origin),
  "app_store_id = " + quote(appStoreId),
  "",
  "[harmony]",
  "base_url = " + quote(baseUrl),
  "trusted_origin = " + quote(origin),
  "update_url = " + quote(harmonyUpdateUrl),
  "store_url = " + quote("appmarket://details?id=" + identifier),
  "",
  "[android.channels.official]",
  "base_url = " + quote(baseUrl),
  "trusted_origin = " + quote(origin),
  'update_mode = "apk"',
  "update_url = " + quote(updateUrl),
  "",
].join("\n");

fs.copyFileSync(iconSource, path.resolve(weboxRoot, "template/app-icon.png"));
fs.writeFileSync(path.resolve(weboxRoot, "webox.toml"), toml);
console.log("Prepared Webox config for " + (app.name ?? "My Web App") + " (" + identifier + ")");
console.log("Website: " + baseUrl);

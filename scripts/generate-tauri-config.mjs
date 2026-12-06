import fs from "node:fs";

const input = process.argv[2] ?? "config/app.json";
const config = JSON.parse(fs.readFileSync(input, "utf8"));
const app = config.app ?? {};
if (!app.name || !app.version || !app.websiteUrl || !app.identifier) {
  throw new Error("app.name, app.version, app.websiteUrl and app.identifier are required");
}
const url = new URL(app.websiteUrl);
if (!["https:", "http:"].includes(url.protocol)) throw new Error("websiteUrl must use HTTP(S)");
const tauri = {
  "$schema": "https://schema.tauri.app/config/2",
  productName: app.name,
  version: app.version,
  identifier: app.identifier,
  build: { frontendDist: "../desktop" },
  app: {
    windows: [{
      label: "main",
      title: app.name,
      url: url.href,
      width: 1200,
      height: 800,
      minWidth: 360,
      minHeight: 560,
      resizable: true,
      center: true
    }],
    security: { csp: null }
  },
  bundle: { active: true, targets: "all", icon: ["icons/32x32.png", "icons/128x128.png", "icons/128x128@2x.png", "icons/icon.icns", "icons/icon.ico"] }
};
fs.mkdirSync("src-tauri", { recursive: true });
fs.writeFileSync("src-tauri/tauri.conf.json", JSON.stringify(tauri, null, 2) + "\n");
fs.writeFileSync("src-tauri/generated_app.json", JSON.stringify(config, null, 2) + "\n");
console.log("Generated Tauri configuration for " + app.name);

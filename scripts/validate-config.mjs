import fs from "node:fs";

const file = process.argv[2] || "config/app.json";
const config = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];

const required = (value, label) => {
  if (typeof value !== "string" || !value.trim()) errors.push(label + " is required");
};

required(config?.app?.name, "app.name");
required(config?.app?.version, "app.version");
required(config?.app?.websiteUrl, "app.websiteUrl");
required(config?.app?.identifier, "app.identifier");

try {
  const url = new URL(config.app.websiteUrl);
  if (!["http:", "https:"].includes(url.protocol)) errors.push("app.websiteUrl must use HTTP or HTTPS");
} catch {
  errors.push("app.websiteUrl must be a valid URL");
}

if (typeof config?.app?.version === "string" && !/^\d+(?:\.\d+){0,2}$/.test(config.app.version)) {
  errors.push("app.version must contain one to three numeric components, such as 1.2.3");
}

if (typeof config?.app?.identifier === "string" &&
    !/^[A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z][A-Za-z0-9]*){2,}$/.test(config.app.identifier)) {
  errors.push("app.identifier must be a reverse-DNS ID with at least three segments");
}

if (config?.platforms && !Object.values(config.platforms).some(Boolean)) {
  errors.push("At least one platform must be enabled");
}

if (errors.length) {
  console.error("Configuration errors:");
  for (const error of errors) console.error("- " + error);
  process.exit(1);
}

console.log("Configuration is valid:", file);

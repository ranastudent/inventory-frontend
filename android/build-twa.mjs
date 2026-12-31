// Generates the Android TWA project from the live web manifest, non-interactively.
// Usage: WEB_URL=https://stocksathi-web.onrender.com VERSION_NAME=1.0.0 VERSION_CODE=1 node build-twa.mjs <outDir> <keystorePath>
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ConsoleLog, TwaGenerator, TwaManifest } from "@bubblewrap/core";

const cfg = JSON.parse(readFileSync(new URL("./twa-config.json", import.meta.url), "utf8"));
const outDir = resolve(process.argv[2] ?? "twa-build");
const keystore = resolve(process.argv[3] ?? "stocksathi.jks");
const web = (process.env.WEB_URL ?? `https://${cfg.host}`).replace(/\/$/, "");
const manifestUrl = `${web}/manifest.webmanifest`;

const res = await fetch(manifestUrl);
if (!res.ok) throw new Error(`Could not load ${manifestUrl}: ${res.status}`);
const webManifest = await res.json();
const base = TwaManifest.fromWebManifestJson(new URL(manifestUrl), webManifest);
const json = base.toJson();

Object.assign(json, {
  packageId: cfg.packageId,
  host: new URL(web).host,
  name: cfg.name,
  launcherName: cfg.launcherName,
  startUrl: cfg.startUrl,
  themeColor: cfg.themeColor,
  navigationColor: cfg.navigationColor,
  backgroundColor: cfg.backgroundColor,
  fallbackType: cfg.fallbackType,
  minSdkVersion: cfg.minSdkVersion,
  enableNotifications: false,
  appVersionName: process.env.VERSION_NAME ?? "1.0.0",
  appVersionCode: Number(process.env.VERSION_CODE ?? 1),
  signingKey: { path: keystore, alias: cfg.keyAlias },
  generatorApp: "stocksathi-ci"
});

const manifest = new TwaManifest(json);
const errors = manifest.validate?.();
if (errors) throw new Error(`Invalid TWA manifest: ${errors}`);
await new TwaGenerator().createTwaProject(outDir, manifest, new ConsoleLog("twa"));
await manifest.saveToFile(resolve(outDir, "twa-manifest.json"));
console.log(`TWA project generated in ${outDir} for ${json.host} (${json.packageId} ${json.appVersionName}/${json.appVersionCode})`);

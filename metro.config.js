const { existsSync } = require("node:fs");
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
if (process.env.CI) config.resolver.useWatchman = false;
const profile = path.join(__dirname, "profile.local.json");

config.resolver.resolveRequest = (context, name, platform) => {
  if (
    name === "./currentProfile.json" &&
    context.originModulePath === path.join(__dirname, "data", "index.ts") &&
    context.dev &&
    existsSync(profile)
  ) {
    return { type: "sourceFile", filePath: profile };
  }
  return context.resolveRequest(context, name, platform);
};
module.exports = config;

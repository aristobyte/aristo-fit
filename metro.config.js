const { existsSync } = require("node:fs");
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
if (process.env.CI) config.resolver.useWatchman = false;
const profile = path.join(__dirname, "profile.local.json");

// Only the local development bundle may include a personal questionnaire.
config.resolver.resolveRequest = (context, name, platform) => {
  if (name === "@/data/currentProfile.json" && context.dev && existsSync(profile)) {
    return { type: "sourceFile", filePath: profile };
  }
  return context.resolveRequest(context, name, platform);
};
module.exports = config;

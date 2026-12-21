const fs = require("node:fs/promises");
const path = require("node:path");
const listings = require("./store/listings.json");
const assets = require("./store/assets.cjs");
const validate = require("./store/validate.cjs");
const { expo } = require("../app.json");
const { version } = require("../package.json");

const apple = "fastlane/ios/metadata";
const play = "fastlane/metadata/android";
const company = "https://aristobyte.com";

async function write(folder, name, value, limit, bytes = false) {
  const size = bytes ? Buffer.byteLength(value) : [...value].length;
  if (!value.trim() || size > limit) throw new Error(folder + "/" + name + " exceeds " + limit + " or is empty");
  await fs.mkdir(folder, { recursive: true });
  await fs.writeFile(path.join(folder, name + ".txt"), value + "\n");
}

async function generate() {
  if (version !== expo.version) throw new Error("App and package version mismatch");
  for (const [locale, text] of Object.entries(listings)) {
    const ios = apple + "/" + locale;
    const android = play + "/" + (locale === "pl" ? "pl-PL" : locale);
    const description = text.description.join("\n\n");
    await write(ios, "name", text.title, 30);
    await write(ios, "subtitle", text.subtitle, 30);
    await write(ios, "description", description, 4000);
    await write(ios, "keywords", text.keywords, 100, true);
    await write(ios, "promotional_text", text.promo, 170);
    await write(ios, "release_notes", text.notes, 4000);
    await write(ios, "support_url", company + "/contact", 255);
    await write(ios, "privacy_url", company + "/compliance/privacy-policy", 255);
    await write(ios, "marketing_url", company + "/", 255);
    await write(android, "title", text.title, 30);
    await write(android, "short_description", text.short, 80);
    await write(android, "full_description", description, 4000);
    await write(android + "/changelogs", "default", text.notes, 500);
  }
  await write(apple, "copyright", "2026 AristoByte", 255);
  await write(apple, "primary_category", "HEALTH_AND_FITNESS", 255);
  await write(apple, "secondary_category", "FOOD_AND_DRINK", 255);
  await write(apple + "/review_information", "email_address", "info@aristobyte.com", 255);
  await write(apple + "/review_information", "notes", [
    "No account, subscription, wearable or sign-in is required. Tap Pomiń in the top right to skip the optional Polish questionnaire. Open the sliders at the top left, then Język → English (UK).",
    "Open Discover and select a recipe to view quantities, steps and shopping list actions. Open Workout and expand an exercise to view instructions and record sets. Log lets you edit earlier days. For plan suggestions select a plan in Profile and supply measurements.",
    "Diary entries are stored on the device. Settings → Privacy & data lets you export a JSON copy through the system share sheet. Support and policy links open external apps. The core diary, recipes and exercises work offline.",
    "The app provides general wellness estimates. It does not diagnose or treat medical conditions or access HealthKit."
  ].join("\n\n"), 4000);
  await assets();
  await validate(expo, listings);
  console.log("Generated iOS and Android assets and " + Object.keys(listings).length + " store localisations.");
}

async function main() {
  try {
    await generate();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
void main();

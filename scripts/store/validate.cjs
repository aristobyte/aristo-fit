const fs = require("node:fs/promises");
const path = require("node:path");
const Jimp = require("jimp-compact");
const assert = require("node:assert/strict");

async function validateImage(file, width, height, opaque) {
  const bytes = await fs.readFile(file);
  const image = await Jimp.read(bytes);
  assert.equal(image.bitmap.width, width, file);
  assert.equal(image.bitmap.height, height, file);
  if (opaque && file.endsWith(".png")) assert.equal(bytes[25], 2, file + " must be RGB");
}

async function screenshots(folder, width, height, min, max) {
  const files = (await fs.readdir(folder)).filter((file) => file.endsWith(".png"));
  assert(files.length >= min && files.length <= max, folder + " has an invalid screenshot count");
  for (const file of files) await validateImage(path.join(folder, file), width, height, true);
}

module.exports = async function validate(expo, locales) {
  const { ios, android } = expo;
  assert.equal(ios.bundleIdentifier, android.package);
  assert.deepEqual(Object.keys(locales).sort(), ["de-DE", "en-GB", "es-ES", "pl"]);
  for (const icon of Object.values(ios.icon)) await validateImage(icon, 1024, 1024, true);
  await validateImage(android.adaptiveIcon.foregroundImage, 1080, 1080, false);
  await validateImage(android.adaptiveIcon.monochromeImage, 1080, 1080, false);
  const play = "fastlane/metadata/android/";
  await validateImage(play + "en-GB/images/icon.png", 512, 512, false);
  await validateImage(play + "en-GB/images/featureGraphic.jpg", 1024, 500, true);
  await screenshots("fastlane/ios/screenshots/en-GB", 1320, 2868, 1, 10);
  for (const language of ["pl-PL", "en-GB"]) {
    await screenshots(play + language + "/images/phoneScreenshots", 1080, 1920, 4, 8);
  }
};

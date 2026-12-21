const Jimp = require("jimp-compact");
const fs = require("node:fs/promises");

async function buildAssets() {
  const root = "assets/brand";
  await fs.mkdir(root, { recursive: true });
  const original = await Jimp.read("assets/images/icon.png");
  const mark = original.clone().autocrop();
  const day = 0xfff8efff;
  const night = 0x101318ff;
  const clear = 0x00000000;

  function icon(size, width, background, monochrome = false) {
    const layer = mark.clone().resize(width, Jimp.AUTO, Jimp.RESIZE_BICUBIC);
    if (monochrome) {
      layer.scan(0, 0, width, layer.bitmap.height, (_, __, i) => layer.bitmap.data.fill(255, i, i + 3));
    }
    return new Jimp(size, size, background).composite(layer, (size - width) / 2, (size - layer.bitmap.height) / 2);
  }

  const adaptive = icon(1080, 570, clear);
  // Only the central 66 dp circle of a 108 dp adaptive layer is guaranteed to survive every mask.
  adaptive.scan(0, 0, 1080, 1080, (x, y, i) => {
    if (adaptive.bitmap.data[i + 3] && Math.hypot(x - 540, y - 540) > 330) {
      throw new Error("Android adaptive icon exceeds the safe zone");
    }
  });

  await adaptive.writeAsync(root + "/adaptive.png");
  await icon(1080, 570, clear, true).writeAsync(root + "/monochrome.png");
  await icon(1024, 754, night).colorType(2).writeAsync(root + "/icon.png");
  await icon(1024, 754, day).colorType(2).writeAsync(root + "/light.png");
  await icon(1024, 754, 0x000000ff).greyscale().colorType(2).writeAsync(root + "/tinted.png");
  await icon(1024, 940, clear).writeAsync(root + "/splash.png");
  const play = "fastlane/metadata/android/en-GB/images";
  await fs.mkdir(play, { recursive: true });
  await icon(512, 376, night).writeAsync(play + "/icon.png");
  const banner = await Jimp.read("docs/og.png");
  await banner.cover(1024, 500).quality(96).writeAsync(play + "/featureGraphic.jpg");
}
module.exports = buildAssets;

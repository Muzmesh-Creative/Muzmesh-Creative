// Original generated mockup backgrounds for the MuzMesh identity film.
// This image is a four-up image atlas. Keep the original @2x source with the film.
// Regenerate the smaller preview with node identity-materials.cjs.
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const fs = require("node:fs");
process.chdir(__dirname);
loadImage("identity-materials@2x.png").then((im) => {
  const c = createCanvas(Math.round(im.width / 2), Math.round(im.height / 2));
  c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  fs.writeFileSync("identity-materials.png", c.toBuffer("image/png"));
});

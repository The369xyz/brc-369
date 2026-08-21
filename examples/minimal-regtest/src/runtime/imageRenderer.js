async function imageRenderer({ mode, imageList, width, height }) {
  const sources = mode === "separate-attributes"
    ? Object.values(imageList || {}).flat()
    : imageList;

  if (!Array.isArray(sources) || sources.length === 0) {
    throw new Error("No image layers were provided");
  }

  const images = await Promise.all(sources.map(loadImage));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is unavailable");

  for (const image of images) context.drawImage(image, 0, 0, width, height);

  canvas.style.cssText = "display:block;width:100%;height:auto";
  document.body.style.margin = "0";
  document.body.replaceChildren(canvas);
  return canvas;
}

function loadImage(inscriptionId) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${inscriptionId}`));
    image.src = inscriptionId.startsWith("/content/")
      ? inscriptionId
      : `/content/${inscriptionId}`;
  });
}

window.imageRenderer = imageRenderer;

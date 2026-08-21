async function imageRenderer({ mode, imageList, width, height }) {
  const sources = normalizeSources(mode, imageList);
  if (!sources.length) throw new Error("No image layers were provided");

  // Promise.all preserves source order even when network responses finish out of order.
  const images = await Promise.all(sources.map(loadImage));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is unavailable");

  for (const image of images) {
    context.drawImage(image, 0, 0, width, height);
  }

  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "auto";
  document.body.style.margin = "0";
  document.body.replaceChildren(canvas);
  return canvas;
}

function normalizeSources(mode, imageList) {
  if (mode === "separate-attributes") {
    if (!imageList || typeof imageList !== "object" || Array.isArray(imageList)) {
      throw new Error("Separate attributes must be an object of ordered arrays");
    }
    return Object.values(imageList).flat();
  }

  if (!Array.isArray(imageList)) {
    throw new Error("Shared and unrevealed states must resolve to an array");
  }
  return imageList;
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

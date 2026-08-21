const prefix = "/content/";
function createImageWithLayers(mode, imageList, width, height, eyebrow_config) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    let loadedImages = 0;
    const imageElements = [];
    function drawImageWithTransform(img, x, y, rotation) {
      context.save();
      context.translate(x + img.width / 2, y + img.height / 2);
      context.rotate((rotation * Math.PI) / 180);
      context.drawImage(img, -img.width / 2, -img.height / 2, width, height);
      context.restore();
    }
    function drawEyebrows() {
      if (imageList.eyebrows.length >= 2) {
        const leftEyebrow = imageElements.eyebrows[0];
        const rightEyebrow = imageElements.eyebrows[1];
        if (leftEyebrow) {
          drawImageWithTransform(
            leftEyebrow,
            eyebrow_config.left_eyebrow_x_position,
            eyebrow_config.left_eyebrow_y_position,
            eyebrow_config.left_eyebrow_rotation
          );
        }
        if (rightEyebrow) {
          drawImageWithTransform(
            rightEyebrow,
            eyebrow_config.right_eyebrow_x_position,
            eyebrow_config.right_eyebrow_y_position,
            eyebrow_config.right_eyebrow_rotation
          );
        }
      }
    }
    const keys = mode === "separate-attributes" ? Object.keys(imageList) : null;
    function drawImages() {
      if (mode === "separate-attributes") {
        keys.forEach((key) => {
          if (key === "eyebrows") {
            drawEyebrows();
          } else {
            imageElements[key].forEach((img) => {
              context.drawImage(img, 0, 0, width, height);
            });
          }
        });
      } else {
        imageElements.forEach((img) => {
          context.drawImage(img, 0, 0, width, height);
        });
      }
      try {
        const base64Image = canvas.toDataURL("image/png");
        const imgElement = document.createElement("img");
        imgElement.src = base64Image;
        imgElement.style.width = "100%";
        document.body.appendChild(imgElement);
        document.body.style.setProperty("margin", "0", "important");
        resolve(imgElement);
      } catch (e) {
        reject(new Error("Failed to export canvas: " + e.message));
      }
    }
    (mode === "separate-attributes"
      ? keys.flatMap((key) => imageList[key])
      : imageList
    ).forEach((src, index) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = prefix + src;
      img.onload = () => {
        if (mode === "separate-attributes") {
          const key = keys.find((k) => imageList[k].includes(src));
          if (!imageElements[key]) imageElements[key] = [];
          imageElements[key].push(img);
        } else {
          imageElements[index] = img;
        }
        loadedImages++;
        if (
          loadedImages ===
          (mode === "separate-attributes"
            ? keys.flatMap((key) => imageList[key]).length
            : imageList.length)
        ) {
          drawImages();
        }
      };
      img.onerror = () =>
        reject(new Error(`Failed to load image: ${prefix}${src}`));
    });
  });
}

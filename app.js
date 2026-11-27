const canvas = document.querySelector("#postcard");
const context = canvas.getContext("2d");
const photoInput = document.querySelector("#photo-input");
const photoLabel = document.querySelector("#photo-label");
const photoError = document.querySelector("#photo-error");
const dropzone = document.querySelector("#dropzone");
const titleInput = document.querySelector("#card-title");
const messageInput = document.querySelector("#card-message");
const previewType = document.querySelector("#preview-type");
const designOptions = document.querySelector(".style-options");
const downloadButton = document.querySelector("#download");
const downloadStatus = document.querySelector("#download-status");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SERIF = '"Times New Roman", "Songti SC", SimSun, "Noto Serif CJK SC", serif';
const SANS = '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';

const state = {
  image: null,
  isSample: true,
  loading: false,
};
// 每次选图使用新的编号，防止较慢的旧结果覆盖新照片。
let photoRequest = 0;

function loadImage(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

async function loadSample() {
  try {
    const image = await loadImage("./assets/sample.jpg");
    if (state.isSample) {
      state.image = image;
      renderPostcard();
    }
  } catch {
    if (state.isSample && !state.loading) {
      showPhotoError("示例照片加载失败。请选择一张自己的照片。");
    }
  }
}

function showPhotoError(message) {
  photoError.textContent = message;
  photoError.hidden = !message;
  photoInput.setAttribute("aria-invalid", String(Boolean(message)));
  photoInput.setAttribute("aria-describedby", message ? "photo-hint photo-error" : "photo-hint");
}

async function usePhoto(file) {
  if (!file) return;
  const request = ++photoRequest;
  state.loading = false;
  showPhotoError("");

  if (!IMAGE_TYPES.has(file.type) && !(file.type === "" && /\.(jpe?g|png|webp)$/i.test(file.name))) {
    showPhotoError("请选择 JPG、PNG 或 WebP 图片。");
    renderPostcard();
    return;
  }

  if (file.size > MAX_FILE_BYTES) {
    showPhotoError("照片超过 20 MB，请选择一张较小的图片。");
    renderPostcard();
    return;
  }

  state.loading = true;
  renderPostcard();
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    if (request !== photoRequest) return;
    state.image = image;
    state.isSample = false;
    photoLabel.textContent = file.name;
    previewType.textContent = "我的照片";
  } catch {
    if (request === photoRequest) {
      showPhotoError("这张照片无法打开。请换一张图片再试。");
    }
  } finally {
    URL.revokeObjectURL(url);
    if (request === photoRequest) {
      state.loading = false;
      renderPostcard();
    }
  }
}

// 等比填满照片区域，从原图中心取景。
function drawPhoto(image, x, y, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function fill(color, x = 0, y = 0, width = WIDTH, height = HEIGHT) {
  context.fillStyle = color;
  context.fillRect(x, y, width, height);
}

function wrapMessage(message, width) {
  const lines = [];

  for (const paragraph of message.split("\n")) {
    let line = "";
    const words = paragraph.match(/[^\S\n]+|[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*|./gu) ?? [];
    for (const word of words) {
      if (line && context.measureText(line + word).width > width) {
        lines.push(line.trimEnd());
        line = "";
      }
      // 过长的英文单词也能在可用宽度内换行。
      for (const character of line ? word : word.trimStart()) {
        if (line && context.measureText(line + character).width > width) {
          lines.push(line);
          line = "";
        }
        line += character;
      }
    }
    lines.push(line.trimEnd());
  }

  return lines;
}

function drawCaption(title, message, color, x, y, width, bottom, titleSize) {
  context.fillStyle = color;
  context.textAlign = "left";
  context.textBaseline = "top";

  if (title) {
    context.font = `italic 700 ${titleSize}px ${SERIF}`;
    context.fillText(title, x, y, width);
    y += titleSize + 12;
  }

  if (!message) return;
  let size = 32;
  let lines;
  do {
    context.font = `${size}px ${SANS}`;
    lines = wrapMessage(message, width);
    if (y + lines.length * (size + 7) <= bottom || size <= 21) break;
    size -= 1;
  } while (true);

  const maxLines = Math.max(1, Math.floor((bottom - y) / (size + 7)));
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last && context.measureText(last + "…").width > width) {
      last = Array.from(last).slice(0, -1).join("");
    }
    lines[maxLines - 1] = last + "…";
  }
  lines.forEach((line, index) => context.fillText(line, x, y + index * (size + 7), width));
}

function drawPostmark() {
  context.save();
  context.translate(1310, 862);
  context.rotate(-0.15);
  context.strokeStyle = "#a94b36";
  context.fillStyle = "#a94b36";
  context.lineWidth = 3;
  for (const radius of [72, 62]) {
    context.beginPath();
    context.arc(0, 0, radius, 0, 2 * Math.PI);
    context.stroke();
  }
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = '700 17px "Courier New", monospace';
  context.fillText("AIR MAIL", 0, -14);
  context.font = '15px "Courier New", monospace';
  context.fillText("POSTCARD", 0, 15);
  for (const y of [-18, 0, 18]) {
    context.beginPath();
    context.moveTo(69, y);
    context.bezierCurveTo(88, y - 11, 117, y + 11, 142, y);
    context.stroke();
  }
  context.restore();
}

function drawClassic(image, title, message) {
  fill("#fff3db");
  drawPhoto(image, 35, 35, 1430, 700);
  drawCaption(title, message, "#362e24", 68, 768, 1100, 967, 73);
  drawPostmark();
}

function drawFilm(image, title, message) {
  fill("#302720");
  drawPhoto(image, 75, 37, 1350, 695);
  for (const x of [25, 1447]) {
    for (let y = 54; y < 730; y += 78) {
      fill("#f2d7aa", x, y, 27, 37);
    }
  }
  drawCaption(title, message, "#ffead0", 76, 771, 1348, 967, 70);
}

function drawFull(image, title, message) {
  fill("#fff8e9");
  drawPhoto(image, 0, 0, WIDTH, HEIGHT);
  if (!title && !message) return;

  const shade = context.createLinearGradient(0, 600, 0, HEIGHT);
  shade.addColorStop(0, "#14131000");
  shade.addColorStop(1, "#141310e8");
  fill(shade, 0, 600, WIDTH, 400);
  drawCaption(title, message, "#fff8e9", 70, 761, 1360, 966, 78);
}

const layouts = {
  classic: drawClassic,
  film: drawFilm,
  full: drawFull,
};

// 预览和导出的 PNG 使用同一张画布。
function renderPostcard() {
  downloadButton.disabled = !state.image || state.loading;
  if (!state.image) return;

  const title = titleInput.value.trim() || (state.isSample ? "Greetings from Italy" : "");
  const message = messageInput.value.trim() || (state.isSample ? "海风、阳光，还有舍不得走的下午。" : "");
  const design = document.querySelector('input[name="design"]:checked').value;
  layouts[design](state.image, title, message);
  canvas.setAttribute("aria-label", ["明信片预览", title, message].filter(Boolean).join("。"));
}

function downloadPostcard() {
  downloadStatus.textContent = "";
  canvas.toBlob((blob) => {
    if (!blob) {
      downloadStatus.textContent = "图片生成失败，请重试。";
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "postcard.png";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    downloadStatus.textContent = "已开始下载明信片。";
  }, "image/png");
}

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  photoInput.value = "";
  usePhoto(file);
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("is-dragging");
});
dropzone.addEventListener("dragleave", (event) => {
  if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove("is-dragging");
});
dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("is-dragging");
  usePhoto(event.dataTransfer.files[0]);
});

titleInput.addEventListener("input", renderPostcard);
messageInput.addEventListener("input", renderPostcard);
designOptions.addEventListener("change", renderPostcard);
downloadButton.addEventListener("click", downloadPostcard);

loadSample();

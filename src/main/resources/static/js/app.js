/*
 * EcoScan AI starter.
 * To enable real AI predictions, train/export a TensorFlow.js image model and
 * set MODEL_URL to its hosted model.json URL. See README.md.
 */
const MODEL_URL = ""; // Example: https://your-host/model.json

const video = document.getElementById("camera");
const canvas = document.getElementById("captureCanvas");
const placeholder = document.getElementById("cameraPlaceholder");
const startButton = document.getElementById("startCamera");
const scanButton = document.getElementById("scanButton");
const resetButton = document.getElementById("resetButton");
const cameraMessage = document.getElementById("cameraMessage");
let cameraStream = null;
let model = null;
let latestResult = null;

async function startCamera() {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    video.srcObject = cameraStream;
    placeholder.hidden = true;
    scanButton.disabled = false;
    cameraMessage.textContent = "Camera ready. Place one item in view and press Scan item.";
    startButton.textContent = "Camera ready";
    startButton.disabled = true;
  } catch (error) {
    cameraMessage.textContent = "Could not open camera. Allow camera permission and use localhost or an HTTPS website.";
  }
}

async function loadModel() {
  if (!MODEL_URL) return null;
  if (!window.tf) throw new Error("TensorFlow.js could not load.");
  if (!model) model = await tf.loadLayersModel(MODEL_URL);
  return model;
}

async function predictWaste(imageCanvas) {
  // A trained model must be connected here. No fake prediction is returned.
  const loadedModel = await loadModel();
  if (!loadedModel) {
    throw new Error("AI model is not connected yet. Add your trained TensorFlow.js model URL in src/main/resources/static/js/app.js. See README.md.");
  }
  // Expected model: image input 224x224, output probabilities in the class order
  // defined in README.md. Change preprocessing if your model uses another size.
  const input = tf.tidy(() => tf.browser.fromPixels(imageCanvas)
    .resizeBilinear([224, 224]).toFloat().div(255).expandDims(0));
  const prediction = loadedModel.predict(input);
  const values = await prediction.data();
  input.dispose();
  prediction.dispose();
  const classes = ["banana peel", "paper", "cardboard", "steel can", "plastic bottle", "glass bottle", "vegetable waste"];
  let bestIndex = 0;
  values.forEach((value, index) => { if (value > values[bestIndex]) bestIndex = index; });
  if (bestIndex >= classes.length) throw new Error("Model output classes do not match the class list in app.js.");
  return { label: classes[bestIndex], confidence: Number(values[bestIndex]) };
}

async function scanItem() {
  if (!video.videoWidth) {
    cameraMessage.textContent = "Start the camera first.";
    return;
  }
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  scanButton.disabled = true;
  cameraMessage.textContent = "Checking image…";
  try {
    const prediction = await predictWaste(canvas);
    const response = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prediction)
    });
    if (!response.ok) throw new Error("The server could not classify this result.");
    latestResult = await response.json();
    showResult(latestResult);
    cameraMessage.textContent = "Scan complete. Press Reset before the next item.";
  } catch (error) {
    cameraMessage.textContent = error.message;
  } finally {
    scanButton.disabled = false;
  }
}

function showResult(data) {
  document.getElementById("emptyResult").hidden = true;
  document.getElementById("result").hidden = false;
  document.getElementById("itemName").textContent = data.item || "Unknown item";
  const percent = Math.round((data.confidence || 0) * 100);
  document.getElementById("confidence").textContent = percent + "%";
  document.getElementById("confidenceBar").style.width = percent + "%";
  document.getElementById("binName").textContent = data.bin;
  document.getElementById("category").textContent = data.category;
  document.getElementById("tip").textContent = data.tip;
  document.getElementById("binPanel").dataset.color = data.binColor || "gray";
}

function resetScan() {
  latestResult = null;
  document.getElementById("result").hidden = true;
  document.getElementById("emptyResult").hidden = false;
  document.getElementById("itemName").textContent = "—";
  document.getElementById("confidence").textContent = "—";
  document.getElementById("confidenceBar").style.width = "0";
  cameraMessage.textContent = cameraStream ? "Ready for the next item." : "Start the camera to begin scanning.";
  window.speechSynthesis?.cancel();
}

function speakResult() {
  if (!latestResult) return;
  const language = document.getElementById("language").value;
  const message = language === "ta-IN"
    ? `${latestResult.item}. ${latestResult.bin}. ${latestResult.tip}`
    : `${latestResult.item} detected. Please put it in the ${latestResult.bin}. ${latestResult.tip}`;
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = language;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

startButton.addEventListener("click", startCamera);
scanButton.addEventListener("click", scanItem);
resetButton.addEventListener("click", resetScan);
document.getElementById("speakButton").addEventListener("click", speakResult);
window.addEventListener("beforeunload", () => cameraStream?.getTracks().forEach(track => track.stop()));

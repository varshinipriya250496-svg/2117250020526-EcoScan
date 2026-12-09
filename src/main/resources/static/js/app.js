
/* =====================================
   ECOSCAN AI - SMART WASTE SCANNER
===================================== */

// Add trained TensorFlow.js model URL here later.
const MODEL_URL = "";

const CLASSES = [
    "banana peel",
    "paper",
    "cardboard",
    "steel can",
    "plastic bottle",
    "glass bottle",
    "vegetable waste"
];

const CONFIDENCE_THRESHOLD = 0.65;

// HTML Elements
const video = document.getElementById("camera");
const canvas = document.getElementById("captureCanvas");
const placeholder = document.getElementById("cameraPlaceholder");

const startButton = document.getElementById("startCamera");
const scanButton = document.getElementById("scanButton");
const resetButton = document.getElementById("resetButton");
const speakButton = document.getElementById("speakButton");

const cameraMessage = document.getElementById("cameraMessage");

let cameraStream = null;
let model = null;
let latestResult = null;
let isScanning = false;


// =====================================
// START CAMERA
// =====================================

async function startCamera() {

    try {

        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Camera requires HTTPS or localhost.");
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            },
            audio: false
        });

        video.srcObject = cameraStream;

        await video.play();

        placeholder.hidden = true;

        scanButton.disabled = false;
        startButton.disabled = true;

        startButton.textContent = "Camera Ready";

        cameraMessage.textContent =
            "Camera ready! Place one item clearly and press Scan Item.";

    } catch (error) {

        cameraMessage.textContent =
            "Camera access failed. Please allow camera permission.";

        console.error("Camera error:", error);

    }
}


// =====================================
// LOAD AI MODEL
// =====================================

async function loadModel() {

    if (!MODEL_URL) {

        throw new Error(
            "AI model is not connected yet. Please add the trained model URL."
        );

    }

    if (!window.tf) {

        throw new Error("TensorFlow.js failed to load.");

    }

    if (!model) {

        model = await tf.loadLayersModel(MODEL_URL);

    }

    return model;
}


// =====================================
// AI IMAGE PREDICTION
// =====================================

async function predictWaste(imageCanvas) {

    const loadedModel = await loadModel();

    const input = tf.tidy(() => {

        return tf.browser
            .fromPixels(imageCanvas)
            .resizeBilinear([224, 224])
            .toFloat()
            .div(255)
            .expandDims(0);

    });

    let prediction;

    try {

        prediction = loadedModel.predict(input);

        const values = await prediction.data();

        if (values.length !== CLASSES.length) {

            throw new Error(
                "AI model output does not match the configured classes."
            );

        }

        let bestIndex = 0;

        values.forEach((value, index) => {

            if (value > values[bestIndex]) {
                bestIndex = index;
            }

        });

        return {
            label: CLASSES[bestIndex],
            confidence: Number(values[bestIndex])
        };

    } finally {

        input.dispose();

        if (prediction) {
            prediction.dispose();
        }

    }

}


// =====================================
// SCAN ITEM
// =====================================

async function scanItem() {

    if (isScanning) return;

    if (!cameraStream || !video.videoWidth) {

        cameraMessage.textContent =
            "Please start the camera first.";

        return;

    }

    isScanning = true;
    scanButton.disabled = true;

    try {

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");

        context.drawImage(
            video,
            0,
            0,
            canvas.width,
            canvas.height
        );

        cameraMessage.textContent =
            "AI is analyzing your waste item...";

        const prediction = await predictWaste(canvas);

        if (prediction.confidence < CONFIDENCE_THRESHOLD) {

            latestResult = {
                item: prediction.label,
                category: "Uncertain / Unknown",
                bin: "Please rescan",
                binColor: "gray",
                tip: "The item could not be identified confidently. Try better lighting and scan one item.",
                confidence: prediction.confidence,
                recognized: false
            };

            showResult(latestResult);

            cameraMessage.textContent =
                "Item uncertain. Please try scanning again.";

            return;

        }

        const response = await fetch("/api/classify", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(prediction)

        });

        if (!response.ok) {

            throw new Error(
                "Server error. Please try again."
            );

        }

        latestResult = await response.json();

        showResult(latestResult);

        cameraMessage.textContent =
            "Scan completed! Press Reset before scanning the next item.";

    } catch (error) {

        cameraMessage.textContent = error.message;

        console.error("Scanning error:", error);

    } finally {

        isScanning = false;

        scanButton.disabled = !cameraStream;

    }

}


// =====================================
// DISPLAY RESULT
// =====================================

function showResult(data) {

    document.getElementById("emptyResult").hidden = true;

    document.getElementById("result").hidden = false;

    document.getElementById("itemName").textContent =
        data.recognized === false
            ? "Unknown Item"
            : data.item || "Unknown Item";

    const confidence = Number(data.confidence) || 0;

    const percent = Math.max(
        0,
        Math.min(100, Math.round(confidence * 100))
    );

    document.getElementById("confidence").textContent =
        percent + "%";

    document.getElementById("confidenceBar").style.width =
        percent + "%";

    document.getElementById("binName").textContent =
        data.bin || "Please check locally";

    document.getElementById("category").textContent =
        data.category || "Unknown";

    document.getElementById("tip").textContent =
        data.tip || "";

    document.getElementById("binPanel").dataset.color =
        data.binColor || "gray";

    document.getElementById("voiceMessage").textContent =
        data.voiceMessage || "";

}


// =====================================
// RESET SCANNER
// =====================================

function resetScan() {

    latestResult = null;

    document.getElementById("result").hidden = true;

    document.getElementById("emptyResult").hidden = false;

    document.getElementById("itemName").textContent = "—";

    document.getElementById("confidence").textContent = "—";

    document.getElementById("confidenceBar").style.width = "0%";

    document.getElementById("binName").textContent = "—";

    document.getElementById("category").textContent = "—";

    document.getElementById("tip").textContent = "";

    document.getElementById("voiceMessage").textContent = "";

    document.getElementById("binPanel").dataset.color = "gray";

    window.speechSynthesis?.cancel();

    cameraMessage.textContent = cameraStream
        ? "Ready for the next item. Scan again!"
        : "Start the camera to begin scanning.";

}


// =====================================
// VOICE ASSISTANT
// =====================================

function speakResult() {

    if (!latestResult) {

        cameraMessage.textContent =
            "Please scan an item first.";

        return;

    }

    if (!window.speechSynthesis) {

        cameraMessage.textContent =
            "Voice output is not supported in this browser.";

        return;

    }

    const language =
        document.getElementById("language").value;

    let message;

    if (language === "ta-IN") {

        if (latestResult.recognized === false) {

            message =
                "பொருளை சரியாக கண்டறிய முடியவில்லை. மீண்டும் ஸ்கேன் செய்யவும்.";

        } else {

            message =
                `கண்டறியப்பட்ட பொருள் ${latestResult.item}. ` +
                `பரிந்துரைக்கப்பட்ட குப்பைத்தொட்டி ${latestResult.bin}. ` +
                `${latestResult.tip}`;

        }

    } else {

        message = latestResult.recognized === false
            ? "The item could not be recognized. Please scan again."
            : `${latestResult.item} detected. Please use the ${latestResult.bin}. ${latestResult.tip}`;

    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);

    utterance.lang = language;

    utterance.rate = 0.9;

    window.speechSynthesis.speak(utterance);

}


// =====================================
// STOP CAMERA
// =====================================

function stopCamera() {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;

    }

    video.srcObject = null;

}


// =====================================
// EVENT LISTENERS
// =====================================

startButton.addEventListener(
    "click",
    startCamera
);

scanButton.addEventListener(
    "click",
    scanItem
);

resetButton.addEventListener(
    "click",
    resetScan
);

speakButton.addEventListener(
    "click",
    speakResult
);

window.addEventListener(
    "beforeunload",
    stopCamera
);


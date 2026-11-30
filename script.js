
const startButton = document.getElementById("start");
const stopButton = document.getElementById("stop");

const red = document.getElementById("red");
const yellow = document.getElementById("yellow");
const green = document.getElementById("green");

const decibels = document.getElementById("decibels");
const status = document.getElementById("status");
const description = document.getElementById("description");
const message = document.getElementById("message");

let audioContext;
let analyser;
let microphone;
let animationId;
let stream;

// Ajuste demonstrativo. Não é calibração real de dB SPL.
const calibrationOffset = 100;

function updateTrafficLight(level) {
  red.classList.remove("active");
  yellow.classList.remove("active");
  green.classList.remove("active");

  if (level > 80) {
    red.classList.add("active");
    status.textContent = "Ruído muito alto!";
    description.textContent =
      "O ambiente está com volume elevado.";
  } 
  else if (level > 60) {
    yellow.classList.add("active");
    status.textContent = "Conversa normal";
    description.textContent =
      "O ambiente apresenta ruído moderado.";
  } 
  else {
    green.classList.add("active");
    status.textContent = "Ambiente silencioso";
    description.textContent =
      "O nível de ruído está baixo.";
  }
}

async function startMicrophone() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: true
    });

    audioContext = new (
      window.AudioContext || window.webkitAudioContext
    )();

    await audioContext.resume();

    analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.5;

    microphone = audioContext.createMediaStreamSource(stream);
    microphone.connect(analyser);

    startButton.disabled = true;
    stopButton.disabled = false;

    message.textContent = "Microfone ativado! Medindo ruído...";

    measureSound();

  } catch (error) {
    message.textContent =
      "Não foi possível acessar o microfone. Verifique a permissão e a conexão segura.";
    console.error(error);
  }
}

function measureSound() {
  const data = new Float32Array(analyser.fftSize);

  analyser.getFloatTimeDomainData(data);

  let sum = 0;

  for (let i = 0; i < data.length; i++) {
    sum += data[i] * data[i];
  }

  const rms = Math.sqrt(sum / data.length);

  let db = rms > 0
    ? 20 * Math.log10(rms) + calibrationOffset
    : 0;

  db = Math.max(0, Math.min(120, db));

  const level = Math.round(db);

  decibels.textContent = level;

  updateTrafficLight(level);

  animationId = requestAnimationFrame(measureSound);
}

function stopMicrophone() {
  cancelAnimationFrame(animationId);

  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }

  if (audioContext && audioContext.state !== "closed") {
    audioContext.close();
  }

  startButton.disabled = false;
  stopButton.disabled = true;

  message.textContent = "Medição interrompida.";

  decibels.textContent = "0";

  updateTrafficLight(0);
}

startButton.addEventListener("click", startMicrophone);
stopButton.addEventListener("click", stopMicrophone);

const canvas = document.getElementById("confetti");
const context = canvas.getContext("2d");
const wishButton = document.getElementById("wishButton");
const heartsContainer = document.getElementById("hearts");
const giftScreen = document.getElementById("giftScreen");
const giftBox = document.getElementById("giftBox");
const cakeInstruction = document.getElementById("cakeInstruction");
const birthdayVideoOverlay = document.getElementById("birthdayVideoOverlay");
const birthdayVideo = document.getElementById("birthdayVideo");
const videoClose = document.getElementById("videoClose");
const videoSound = document.getElementById("videoSound");

let particles = [];
let riveInstance = null;
let riveLoaded = false;
let wishPlayed = false;
let candleLit = false;
let instructionTimer = null;
let typingTimer = null;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createConfetti(count = 90, burst = false) {
  const colors = ["#fde68a", "#f9a8d4", "#c4b5fd", "#fff", "#fb7185"];

  for (let i = 0; i < count; i++) {
    particles.push({
      x: burst ? window.innerWidth / 2 : Math.random() * window.innerWidth,
      y: burst ? window.innerHeight * 0.58 : -20 - Math.random() * window.innerHeight * 0.4,
      size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedX: burst ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 1.4,
      speedY: burst ? -4 - Math.random() * 9 : 1.5 + Math.random() * 3,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.18,
      shape: Math.random() > 0.72 ? "circle" : "rect"
    });
  }
}

function animateConfetti() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((particle) => {
    particle.x += particle.speedX;
    particle.y += particle.speedY;
    particle.speedY += particle.y < window.innerHeight * 0.7 ? 0.04 : 0.12;
    particle.rotation += particle.spin;

    context.save();
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.fillStyle = particle.color;

    if (particle.shape === "circle") {
      context.beginPath();
      context.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.66);
    }

    context.restore();
    return particle.y < window.innerHeight + 30 && particle.x > -30 && particle.x < window.innerWidth + 30;
  });

  requestAnimationFrame(animateConfetti);
}

function releaseHearts(count = 12) {
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = Math.random() > 0.35 ? "♥" : "✦";
    heart.style.left = `${5 + Math.random() * 90}%`;
    heart.style.animationDelay = `${Math.random() * 0.8}s`;
    heart.style.animationDuration = `${4 + Math.random() * 2.5}s`;
    heartsContainer.appendChild(heart);
    setTimeout(() => heart.remove(), 7000);
  }
}

function showTypedInstruction(message, stateClass = "", visibleTime = 4500) {
  if (typingTimer) {
    window.clearInterval(typingTimer);
    typingTimer = null;
  }
  if (instructionTimer) {
    window.clearTimeout(instructionTimer);
    instructionTimer = null;
  }

  cakeInstruction.classList.remove("hidden", "ready");
  if (stateClass) cakeInstruction.classList.add(stateClass);
  cakeInstruction.classList.add("overlay");
  cakeInstruction.classList.add("typing");
  cakeInstruction.textContent = "";

  let index = 0;
  typingTimer = window.setInterval(() => {
    cakeInstruction.textContent = message.slice(0, index + 1);
    index += 1;

    if (index >= message.length) {
      window.clearInterval(typingTimer);
      typingTimer = null;
      instructionTimer = window.setTimeout(() => {
        cakeInstruction.classList.add("hidden");
        instructionTimer = window.setTimeout(() => {
          cakeInstruction.classList.remove("overlay", "typing", "ready", "hidden");
          cakeInstruction.textContent = "";
          instructionTimer = null;
        }, 500);
      }, visibleTime);
    }
  }, 30);
}

function hideInstruction() {
  if (typingTimer) {
    window.clearInterval(typingTimer);
    typingTimer = null;
  }
  if (instructionTimer) {
    window.clearTimeout(instructionTimer);
    instructionTimer = null;
  }

  cakeInstruction.classList.add("hidden");
  instructionTimer = window.setTimeout(() => {
    cakeInstruction.classList.remove("overlay", "typing", "ready", "hidden");
    cakeInstruction.textContent = "";
    instructionTimer = null;
  }, 500);
}

function setRiveInput(name, value) {
  if (!riveInstance || !riveLoaded) return;

  const inputs =
    typeof riveInstance.stateMachineInputs === "function"
      ? riveInstance.stateMachineInputs("State Machine 1")
      : typeof riveInstance.getStateMachineInputs === "function"
        ? riveInstance.getStateMachineInputs("State Machine 1")
        : [];
  const input = inputs.find((item) => item.name === name);
  if (!input) return;

  if (input.type === 3) {
    input.fire();
  } else if (typeof input.value !== "undefined") {
    input.value = value;
  }
}

function lightCandle() {
  if (candleLit) return;

  candleLit = true;
  setRiveInput("IsPressed", false);

  wishButton.disabled = false;
  hideInstruction();
}

function prepareWishButton() {
  wishButton.disabled = true;
  showTypedInstruction("اسحبي المشعل إلى الشمعة لتشعلها أولًا", "", 2200);
}

function extinguishCake() {
  if (wishPlayed) return;
  wishPlayed = true;

  setRiveInput("IsBlowing", true);
  setRiveInput("Candle", false);
  setRiveInput("FireMatch", false);

  window.setTimeout(() => setRiveInput("IsBlowing", false), 900);
  birthdayVideoOverlay.classList.add("visible");
  birthdayVideoOverlay.setAttribute("aria-hidden", "false");
  birthdayVideo.currentTime = 0;
  birthdayVideo.muted = false;
  birthdayVideo.volume = 1;
  birthdayVideo.play().catch((error) => {
    videoSound.hidden = false;
    videoSound.textContent = "اضغطي لتشغيل الفيديو والصوت";
    console.warn("Automatic video playback was blocked:", error);
  });
}

function setupCakeRive() {
  if (!window.rive) return;

  riveInstance = new window.rive.Rive({
    src: "./rvie/4788-9655-mely-birthday.riv",
    canvas: document.getElementById("cakeCanvas"),
    autoplay: true,
    stateMachines: "State Machine 1",
    onLoad: () => {
      riveLoaded = true;
      riveInstance.resizeDrawingSurfaceToCanvas();
    },
    onLoadError: () => {
      riveLoaded = false;
    }
  });

  window.__cakeRive = riveInstance;
  prepareWishButton();

  const cakeRiveElement = document.getElementById("cakeRive");
  let dragStarted = false;
  let dragMoved = false;
  let pageScrolled = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartScrollX = 0;
  let dragStartScrollY = 0;

  cakeRiveElement.addEventListener("pointerdown", (event) => {
    dragStarted = true;
    dragMoved = false;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragStartScrollX = window.scrollX;
    dragStartScrollY = window.scrollY;
    pageScrolled = false;
    setRiveInput("IsPressed", true);
  });

  cakeRiveElement.addEventListener("pointermove", (event) => {
    if (!dragStarted) return;
    if (
      Math.abs(window.scrollX - dragStartScrollX) > 2 ||
      Math.abs(window.scrollY - dragStartScrollY) > 2
    ) {
      pageScrolled = true;
      return;
    }

    const deltaX = Math.abs(event.clientX - dragStartX);
    const deltaY = Math.abs(event.clientY - dragStartY);
    if (deltaX >= 28 && deltaX > deltaY * 0.6) dragMoved = true;
  });

  cakeRiveElement.addEventListener("pointerup", () => {
    setRiveInput("IsPressed", false);
    if (
      dragStarted &&
      dragMoved &&
      !pageScrolled &&
      window.scrollX === dragStartScrollX &&
      window.scrollY === dragStartScrollY
    ) {
      lightCandle();
    }
    dragStarted = false;
    dragMoved = false;
    pageScrolled = false;
  });

  cakeRiveElement.addEventListener("pointercancel", () => {
    setRiveInput("IsPressed", false);
    dragStarted = false;
    dragMoved = false;
    pageScrolled = false;
  });
}

window.addEventListener("DOMContentLoaded", setupCakeRive);

giftBox.addEventListener("click", () => {
  giftBox.classList.add("opening");
  createConfetti(70, true);
  releaseHearts(7);

  window.setTimeout(() => {
    giftScreen.classList.add("opened");
  }, 650);
});

function closeBirthdayVideo() {
  birthdayVideo.pause();
  birthdayVideo.currentTime = 0;
  birthdayVideoOverlay.classList.remove("visible");
  birthdayVideoOverlay.setAttribute("aria-hidden", "true");
}

videoClose.addEventListener("click", closeBirthdayVideo);
birthdayVideo.addEventListener("ended", closeBirthdayVideo);

videoSound.addEventListener("click", () => {
  birthdayVideo.muted = false;
  birthdayVideo.volume = 1;
  birthdayVideo.play().catch((error) => {
    console.warn("Video playback could not start:", error);
  });
});

wishButton.addEventListener("click", () => {
  if (!candleLit) {
    prepareWishButton();
    cakeInstruction.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-6px)" },
        { transform: "translateX(6px)" },
        { transform: "translateX(0)" }
      ],
      { duration: 420, easing: "ease-out" }
    );
    return;
  }

  createConfetti(85, true);
  releaseHearts(10);
  extinguishCake();
  wishButton.querySelector("span:first-child").textContent = "تمت الأمنية!";
  wishButton.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.08)" },
      { transform: "scale(1)" }
    ],
    { duration: 500, easing: "ease-out" }
  );
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
createConfetti(40);
animateConfetti();

setTimeout(() => releaseHearts(3), 900);

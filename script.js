// ===========================
// DATA + LOCALSTORAGE
// ===========================
let age = parseInt(localStorage.getItem("age")) || 0;
let hunger = parseFloat(localStorage.getItem("hunger")) || 100;
let energy = parseFloat(localStorage.getItem("energy")) || 100;
let fun = parseFloat(localStorage.getItem("fun")) || 100;
let alive = localStorage.getItem("alive") !== "false";
 
let currentOutfit = localStorage.getItem("outfit") || "outfit5";
 
const outfits = {
  outfit1: "../fotos/batmanfit.gif",
  outfit2: "../fotos/flashfit.gif",
  outfit3: "../fotos/monkey.gif",
  outfit4: "../fotos/jokerfit.gif",
  outfit5: "../fotos/base.gif",
  outfit6: "../fotos/shenronfit.gif"
};
 
// ===========================
// ELEMENTS
// ===========================
const pet = document.getElementById("pet");
const hungerBar = document.getElementById("hunger");
const energyBar = document.getElementById("energy");
const funBar = document.getElementById("fun");
const ageText = document.getElementById("age");
const stageText = document.getElementById("stage");
const statusText = document.getElementById("status");
 
const feedSound = document.getElementById("feedSound");
const sleepSound = document.getElementById("sleepSound");
const bgMusic = document.getElementById("bgMusic");
 
const closetOverlay = document.getElementById("closetOverlay");
const openClosetBtn = document.getElementById("openClosetBtn");
 
// ===========================
// BACKGROUND MUSIC
// ===========================
document.addEventListener("click", () => {
  bgMusic.volume = 0.25;
  bgMusic.play().catch(() => {});
}, { once: true });
 
// ===========================
// STAGES
// ===========================
function getStage() {
  if (age < 2) return "infant";
  if (age < 8) return "baby";
  if (age < 20) return "teen";
  if (age < 40) return "adult";
  return "Adult ";
}
 
// ===========================
// OUTFITS
// ===========================
function applyOutfit() {
  pet.src = outfits[currentOutfit];
}
function changeOutfit(outfitName) {
  if (!outfits[outfitName]) return;
  currentOutfit = outfitName;
  localStorage.setItem("outfit", outfitName);
  applyOutfit();
 
  // highlight selected
  document.querySelectorAll('.closet-outfits img').forEach(img => img.classList.remove('selected'));
  const img = document.querySelector(`.closet-outfits img[onclick="changeOutfit('${outfitName}')"]`);
  if(img) img.classList.add('selected');
}
 
// ===========================
// UI UPDATE
// ===========================
function updateUI() {
  hunger = Math.max(0, Math.min(100, hunger));
  energy = Math.max(0, Math.min(100, energy));
  fun = Math.max(0, Math.min(100, fun));
 
  hungerBar.style.width = hunger + "%";
  energyBar.style.width = energy + "%";
  funBar.style.width = fun + "%";
 
  ageText.innerText = age;
  stageText.innerText = getStage();
}
 
// ===========================
// GAME TICK
// ===========================
function gameTick() {
  if (!alive) return;
 
  hunger -= 0.5;
  energy -= 0.5;
  fun -= 0.3;
 
  if (hunger <= 0 || energy <= 0) {
    alive = false;
    statusText.innerText = "yeah.... I died";
    localStorage.setItem("alive", false);
    return;
  }
 
  localStorage.setItem("hunger", hunger);
  localStorage.setItem("energy", energy);
  localStorage.setItem("fun", fun);
 
  updateUI();
}
 
// ===========================
// ACTIONS
// ===========================
function feed() {
  if (!alive) return;
  hunger = Math.min(100, hunger + 10);
  feedSound?.play?.();
  statusText.innerText = "Yummy! Thanks!";
  updateUI();
}
 
function sleep() {
  if (!alive) return;
  energy = Math.min(100, energy + 10);
  sleepSound?.play?.();
  statusText.innerText = "Feeling rested!";
  updateUI();
}
 
// ===========================
// AIM TRAINER MINIGAME
// ===========================
let aimScore = 0;
let aimTarget = document.getElementById("target");
let aimTrainer = document.getElementById("aimTrainer");
let scoreDisplay = document.getElementById("scoreDisplay");
let aimSpeed;
let aimInterval;
 
function startAimTrainer() {
  aimTrainer.style.display = "block";
  aimScore = 0;
  aimSpeed = 1000;
  scoreDisplay.innerText = `Score: 0 / 10`;
 
  moveTarget();
  aimInterval = setInterval(moveTarget, aimSpeed);
 
  aimTrainer.addEventListener('click', missClickHandler);
}
 
function endAimTrainer(message = "Aim Trainer Ended!") {
  clearInterval(aimInterval);
  aimTrainer.style.display = "none";
  scoreDisplay.innerText = "";
  statusText.innerText = message;
  aimTrainer.removeEventListener('click', missClickHandler);
}
 
function moveTarget() {
  const maxX = aimTrainer.clientWidth - aimTarget.clientWidth;
  const maxY = aimTrainer.clientHeight - aimTarget.clientHeight;
 
  const x = Math.random() * maxX;
  const y = Math.random() * maxY;
 
  aimTarget.style.left = x + "px";
  aimTarget.style.top = y + "px";
}
 
// target clicked
aimTarget.addEventListener("click", (e) => {
  e.stopPropagation(); // voorkomt misclick
  aimScore++;
  scoreDisplay.innerText = `Score: ${aimScore} / 10`;
 
  // snelheid verhogen elke 2 hits
  if (aimScore % 2 === 0 && aimSpeed > 300) {
    aimSpeed -= 100;
    clearInterval(aimInterval);
    aimInterval = setInterval(moveTarget, aimSpeed);
  }
 
  // stats beïnvloeden
  hunger = Math.min(100, hunger + 5);
  energy = Math.min(100, energy + 5);
  fun = Math.min(100, fun + 10);
  updateUI();
 
  if (aimScore >= 10) {
    endAimTrainer("W's in the chat you won");
  }
});
 
// misklik sluit het spel
function missClickHandler(e) {
  if (e.target.id !== "target") {
    hunger = Math.max(0, hunger - 5);
    energy = Math.max(0, energy - 10);
    fun = Math.max(0, fun - 5);
    updateUI();
    endAimTrainer(" you snooze you lose.");
  }
}
 
// override play functie
function play() {
  if (!alive) return;
  if (energy < 10) {
    statusText.innerText = "cant you see im tired?";
    return;
  }
 
  startAimTrainer();
  statusText.innerText = "Lets win";
}
 
// ===========================
// RESET
// ===========================
function resetGame() {
  localStorage.clear();
  location.reload();
}
 
// ===========================
// CLOSET
// ===========================
openClosetBtn.addEventListener("click", () => closetOverlay.style.display = "flex");
function closeCloset() { closetOverlay.style.display = "none"; }
 
// ===========================
// RANDOM TIPS
// ===========================
const tips = [
  "Sleep when your energy is low!",
  "Feed me or I get grumpy!",
  "Playing uses energy, be careful!",
  "get me new fit OG",
  "Keep fun high to make me happy!",
  "Hunger too low? Feed me now!",
  "Fun keeps me cheerful!",
  "Don't forget I always come back",
  "I WANT TO LIVE, TAKE ME WITH YOU",
];
 
function randomTip() {
  if (!alive) return;
  const tip = tips[Math.floor(Math.random() * tips.length)];
  statusText.innerText = tip;
  statusText.style.transform = "scale(1.1)";
  setTimeout(() => statusText.style.transform = "scale(1)", 300);
}
 
function scheduleTip() {
  const time = 10000 + Math.random() * 10000;
  setTimeout(() => { randomTip(); scheduleTip(); }, time);
}
scheduleTip();
 
// ===========================
// TIMERS
// ===========================
setInterval(gameTick, 4000);
 
setInterval(() => {
  if (!alive) return;
  age++;
  localStorage.setItem("age", age);
  updateUI();
}, 600000);
 
// ===========================
// INIT
// ===========================
applyOutfit();
updateUI();
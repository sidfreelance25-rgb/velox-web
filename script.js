const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");

function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close" : "Menu";
}

document.addEventListener("click", (event) => {
  toggleMenu(event.target === menu && !nav.classList.contains("open"));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

const brief = document.querySelector("textarea");
let suggestion = "";
document.querySelectorAll("[data-plan]").forEach((link) => {
  link.addEventListener("click", () => {
    if (brief.value && brief.value !== suggestion) return;
    suggestion = link.closest(".plans, .care-plan")
      ? "I’m interested in the " + link.dataset.plan.toLowerCase() + " package. "
      : "I’m interested in a project similar to " + link.dataset.plan + ". ";
    brief.value = suggestion;
  });
});

// Generate a quiet, slowly shifting chord locally, only after a user gesture.
const sound = document.querySelector("#sound");
let audio;
sound?.addEventListener("click", async () => {
  if (!audio) {
    audio = new AudioContext();
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0, audio.currentTime);
    volume.gain.setTargetAtTime(0.035, audio.currentTime, 0.4);
    volume.connect(audio.destination);
    [146.83, 220, 293.66, 294, 369.99, 440.2].forEach((frequency) => {
      const tone = audio.createOscillator();
      tone.frequency.value = frequency;
      tone.connect(volume);
      tone.start();
    });
  }
  const enabled = sound.getAttribute("aria-pressed") === "true";
  if (enabled) await audio.suspend();
  else await audio.resume();
  sound.setAttribute("aria-pressed", String(!enabled));
  sound.lastElementChild.textContent = enabled ? "Sound off" : "Sound on";
});

const currency = document.querySelector("#currency");
if (currency) {
  const rupeesPerDollar = 85;
  let manuallySelected = false;
  function showPrices(code) {
    currency.value = code;
    const usd = code === "USD";
    const format = new Intl.NumberFormat(usd ? "en-US" : "en-IN", {
      style: "currency",
      currency: code,
      maximumFractionDigits: usd ? 2 : 0,
    });
    document.querySelectorAll("[data-inr]").forEach((amount) => {
      amount.textContent = format.format(Number(amount.dataset.inr) / (usd ? rupeesPerDollar : 1));
    });
    document.querySelector("#conversion").textContent = usd
      ? "Estimated USD prices at ₹" + rupeesPerDollar + " per US dollar."
      : "Prices in Indian rupees.";
  }

  currency.addEventListener("change", () => {
    manuallySelected = true;
    showPrices(currency.value);
  });
  fetch("/api/currency", { cache: "no-store" })
    .then((response) => response.ok ? response.json() : null)
    .then((result) => {
      if (!manuallySelected && result?.currency === "USD") showPrices("USD");
    })
    .catch(() => {
      // Keep the INR prices in the HTML when location is unavailable.
    });
}

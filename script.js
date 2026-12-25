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
    suggestion = link.closest(".plans")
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

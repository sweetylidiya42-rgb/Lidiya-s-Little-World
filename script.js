const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Painting patch: pick a colour, then tap squares
const colours = ["#f29bbb", "#b39be0", "#93b88a", "#f4cf6b"];
let paint = colours[0];
colours.forEach((c, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.style.background = c;
  b.setAttribute("aria-label", ["Pink", "Lavender", "Green", "Yellow"][i]);
  b.setAttribute("aria-pressed", i === 0);
  b.onclick = () => {
    paint = c;
    $$("#swatches button").forEach(x => x.setAttribute("aria-pressed", x === b));
  };
  $("#swatches").append(b);
});
for (let i = 0; i < 30; i++) {
  const sq = document.createElement("button");
  sq.type = "button"; sq.setAttribute("aria-label", "Paint square " + (i + 1));
  sq.onclick = () => sq.style.background = paint;
  $("#canvas").append(sq);
}

// Upcycle an old jar
$("#upcycle").onclick = e => {
  const b = e.currentTarget, done = b.getAttribute("aria-pressed") !== "true";
  b.setAttribute("aria-pressed", done);
  b.textContent = done ? "💐" : "🫙";
  $("#upcycleText").textContent = done ? "…now it’s a flower vase!" : "an old jar… tap it";
};

// Music: a different tune for each mood, made by the browser (no files needed)
// gap = seconds between notes, hold = how long a note rings, wave = type of sound
const tunes = {
  dreamy:   { gap: 0.55, hold: 1.4, wave: "sine",
              notes: [330, 494, 587, 740, 659, 494, 440, 587, 494, 330] },
  romantic: { gap: 0.42, hold: 0.9, wave: "triangle",
              notes: [440, 523, 659, 880, 784, 659, 698, 587, 523, 494, 523, 440] },
  happy:    { gap: 0.2, hold: 0.25, wave: "square",
              notes: [523, 659, 784, 659, 880, 784, 1047, 784, 698, 880, 784, 659, 587, 784, 1047] }
};
let audio, playing = [];
$$("[data-tune]").forEach(b => b.onclick = () => {
  const name = b.dataset.tune, tune = tunes[name];
  $("#moodText").textContent = "playing a " + name + " little melody ♪";
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) {
    audio = audio || new Ctx();
    audio.resume();
    playing.forEach(o => o.stop());   // stop the previous mood
    playing = tune.notes.map((freq, i) => {
      const o = audio.createOscillator(), g = audio.createGain();
      const t = audio.currentTime + 0.05 + i * tune.gap;
      o.type = tune.wave;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(tune.wave === "square" ? 0.05 : 0.15, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + tune.hold);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + tune.hold);
      return o;
    });
  }
  for (let i = 0; i < 6; i++) {
    const n = document.createElement("span");
    n.textContent = i % 2 ? "♫" : "♪";
    n.style.left = 10 + i * 15 + "%";
    n.style.animationDelay = i * 0.2 + "s";
    $("#notes").append(n);
    setTimeout(() => n.remove(), 4500);
  }
});

// Style journal: change outfit colours
$$("[data-look]").forEach(b => b.onclick = () => {
  const [dress, scarf, words] = b.dataset.look.split(",");
  $("#outfit").style.setProperty("--dress", dress);
  $("#outfit").style.setProperty("--scarf", scarf);
  $("#lookText").textContent = words;
  $("#outfitStory").textContent = b.dataset.story;
});
$("[data-look]").click();

// Flip the polaroids
$$(".flip").forEach(b => b.onclick = () =>
  b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"));

// Little things speak
$$("[data-say]").forEach(b => {
  b.setAttribute("aria-label", b.dataset.say);
  b.onclick = () => $("#say").textContent = b.dataset.say;
});

// Gentle fade-in while scrolling
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const watcher = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) e.target.classList.add("show");
  }));
  $$(".reveal").forEach(s => watcher.observe(s));
}

// Mobile menu
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
$$("#nav a").forEach(a => a.addEventListener("click", () => {
  $("#nav").classList.remove("open");
  $("#menu").setAttribute("aria-expanded", "false");
}));

// Stickers, gallery and final surprise
$$("[data-note]").forEach(b => b.onclick = () => $("#joyNote").textContent = b.dataset.note);
$$(".shot").forEach(b => b.onclick = () => {
  const img = b.querySelector("img");
  $("#big").src = img.src;
  $("#big").alt = img.alt;
  $("#viewer").showModal();
});
$("#surprise").onclick = () =>
  $("#gift").textContent = "Thank you for visiting. I hope you find a little joy in your day too. 🌸";

// Diary cover: shows first, then swings open like a book (Esc also closes it)
const cover = $("#cover");
if (cover.showModal) cover.showModal();
$("#openDiary").onclick = () => {
  cover.classList.add("opening");
  setTimeout(() => cover.close(), 800);
};

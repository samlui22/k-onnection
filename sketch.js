// K-POP CONCERT MEETUPS — click-through prototype (p5.js)
// Paste into the p5.js web editor (editor.p5js.org). Click only, no typing.
// Put the photos in an "img" folder in the editor's sidebar (names listed in PHOTO_FILES).
// Screen 0: Welcome   Screen 1: Pick a concert   Screen 2: Pick a meetup   Screen 3: Confirmation

let page = 0;
let selectedConcert = 0;
let selectedMeetup = 0;
const S = 440 / 390;   // layout designed at 390 wide, scaled up to the 440 canvas
let buttons = [];

const concerts = [
  { key: "ateez", fandom: "ATINY", artist: "ATEEZ", venue: "SAP Center", date: "July 14", going: 1117 },
  { key: "xg", fandom: "ALPHAZ", artist: "XG", venue: "Oakland Arena", date: "Apr 02", going: 142 },
  { key: "txt", fandom: "MOA", artist: "TXT", venue: "Sofi Stadium", date: "May 21", going: 1205 },
];

const meetups = [
  { key: "pt", title: "Photo Time", time: "4:03 PM", where: "Gate Z Plaza", count: 43 },
  { key: "rpd", title: "Random Dance Play", time: "7:10 PM", where: "Food Court Steps", count: 71 },
  { key: "cs", title: "Cupsleeve Meet-Up", time: "10:24 PM", where: "Main Entrance", count: 124 },
];

const PINK = [255, 154, 204];
const DARKPINK = [255, 77, 166];
const DARK = [24, 16, 44];
const LIGHT = [255, 231, 243];
const GRAY = [120, 120, 130];
const LIGHTGRAY = [235, 235, 240];

// ---------- ARTIST PHOTOS ----------
// (The <img> tags in the old version were HTML, which breaks JavaScript.
//  Images are loaded with loadImage() in preload() instead.)
const imgs = {};
const PHOTO_FILES = {
  ateez: "img/ATEEZ.jpeg",
  xg: "img/XG.jpeg",
  txt: "img/TXT.jpeg",
  pt: "img/PT.jpeg",
  rpd: "img/RPD.jpeg",
  cs: "img/CPSL.jpeg",
};

function preload() {
  for (const k in PHOTO_FILES) {
    imgs[k] = null;
    // if a file isn't uploaded, the sketch still runs and shows a placeholder
    loadImage(PHOTO_FILES[k], (im) => (imgs[k] = im), () => (imgs[k] = null));
  }
}

// circular photo with a white ring (gray placeholder if the image is missing)
function avatar(key, cx, cy, d, label = key) {
  const img = imgs[key];
  push();
  if (img) {
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.arc(cx, cy, d / 2, 0, TWO_PI);
    drawingContext.clip();
    image(img, cx - d / 2, cy - d / 2, d, d);
    drawingContext.restore();
  } else {
    noStroke();
    fill(...LIGHTGRAY);
    circle(cx, cy, d);
    fill(...GRAY);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(d / 3);
    text(label.charAt(0).toUpperCase(), cx, cy);
  }
  noFill();
  stroke(255);
  strokeWeight(3);
  circle(cx, cy, d);
  pop();
}

// ---------- FONT: Maple Mono (loaded from the web via Fontsource CDN) ----------
const FONT = "Maple Mono";
const FONT_CSS = `
@font-face { font-family: "Maple Mono"; font-weight: 400; font-style: normal;
  src: url("https://cdn.jsdelivr.net/fontsource/fonts/maple-mono@latest/latin-400-normal.woff2") format("woff2"); }
@font-face { font-family: "Maple Mono"; font-weight: 700; font-style: normal;
  src: url("https://cdn.jsdelivr.net/fontsource/fonts/maple-mono@latest/latin-700-normal.woff2") format("woff2"); }`;

function loadMapleMono() {
  const style = document.createElement("style");
  style.textContent = FONT_CSS;
  document.head.appendChild(style);
  document.fonts.load('400 16px "Maple Mono"');
  document.fonts.load('700 16px "Maple Mono"');
}

function setup() {
  createCanvas(1440, 3120); // iPhone 16 Pro Max (440 x 956 pt)
  loadMapleMono();
  textFont(FONT);
}

function draw() {
  buttons = [];
  background(...LIGHT);
  push();
  scale(S);
  if (page === 0) drawIntro();
  else if (page === 1) drawWelcome();
  else if (page === 2) drawMeetups();
  else drawConfirm();
  drawProgress();
  pop();
  cursor(overAnyButton() ? HAND : ARROW);
}

// ---------- SCREEN 0: WELCOME ----------
function drawIntro() {
  noStroke();
  fill(255);
  rect(0, 0, 390, 844);

  fill(...LIGHTGRAY);
  circle(-20, 90, 300);
  circle(400, 760, 340);
  fill(255, 77, 166, 45);
  circle(380, 40, 220);
  circle(10, 800, 180);

  const pulse = sin(frameCount * 0.06) * 4;
  fill(...PINK);
  circle(195, 250, 150 + pulse);
  fill(255);
  heart(195, 222, 34);

  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(35);
  fill(...PINK);
  text("Welcome to\nK-ONNECTION!", 195, 360);

  textStyle(NORMAL);
  textSize(15);
  fill(...GRAY);
  text("looking for a new KPOP friend\nto join you?", 195, 465);

  const bx = 70, by = 540, bw = 250, bh = 64;
  const hover = MX() > bx && MX() < bx + bw && MY() > by && MY() < by + bh;
  fill(...(hover ? [255, 110, 185] : PINK));
  rect(bx, by, bw, bh, 32);
  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(20);
  text("click here", bx + bw / 2, by + bh / 2);
  addButton(bx, by, bw, bh, () => (page = 1));

  textAlign(CENTER, TOP);
  textStyle(NORMAL);
  textSize(13);
  fill(170);
  text("meet K-pop fans at concerts", 195, 640);
}

// ---------- SCREEN 1: PICK A CONCERT ----------
function drawWelcome() {
  header("Find your people", "Meet other K-pop fans before the show.");

  // decorative hearts
  for (let i = 0; i < 5; i++) {
    fill(...PINK, 60 + i * 30);
    noStroke();
    heart(60 + i * 68, 170 + sin(frameCount * 0.05 + i) * 6, 22);
  }

  fill(...DARK);
  textAlign(LEFT, TOP);
  textSize(16);
  textStyle(BOLD);
  text("Pick your concert", 24, 230);

  for (let i = 0; i < concerts.length; i++) {
    const y = 262 + i * 128;
    const c = concerts[i];
    const sel = i === selectedConcert;
    card(24, y, 342, 112, sel);
    fill(...(sel ? PINK : DARKPINK));
    noStroke();
    rect(24, y, 10, 112, 14, 0, 0, 14);

    avatar(c.key, 88, y + 56, 84);   // artist photo next to the name

    fill(...DARK);
    textStyle(BOLD);
    textSize(20);
    textAlign(LEFT, TOP);
    text(c.artist, 148, y + 16);
    textStyle(NORMAL);
    textSize(14);
    fill(90);
    text(c.venue + "  •  " + c.date, 148, y + 46);
    fill(...DARKPINK);
    textStyle(BOLD);
    text(c.going + " fans want to meet", 148, y + 74);
    addButton(24, y, 342, 112, () => (selectedConcert = i));
  }

  primaryButton("See meetups  →", 24, 720, 342, 56, () => (page = 2));
}

// ---------- SCREEN 2: PICK A MEETUP ----------
function drawMeetups() {
  const c = concerts[selectedConcert];
  header(c.artist + " meetups", c.venue + "  •  " + c.date);
  avatar(c.key, 332, 66, 84);

  fill(...DARK);
  textAlign(LEFT, TOP);
  textSize(16);
  textStyle(BOLD);
  text("Fans going", 24, 170);
  const cols = [PINK, DARKPINK, [255, 170, 60], [60, 200, 170], [90, 140, 255]];
  for (let i = 0; i < 5; i++) {
    fill(...cols[i]);
    stroke(255);
    strokeWeight(2);
    heart(46 + i * 34, 209, 15);
  }
  noStroke();
  fill(...DARK);
  textSize(14);
  textStyle(NORMAL);
  text("+" + (c.going - 5) + " more", 230, 210);

  fill(...DARK);
  textStyle(BOLD);
  textSize(16);
  text("Choose a meetup", 24, 262);

  for (let i = 0; i < meetups.length; i++) {
    const y = 294 + i * 124;
    const m = meetups[i];
    const sel = i === selectedMeetup;
    card(24, y, 342, 108, sel);

    avatar(m.key, 80, y + 54, 72, m.title);   // meetup photo (placeholder until uploaded)

    fill(...DARK);
    textStyle(BOLD);
    textSize(18);
    textAlign(LEFT, TOP);
    text(m.title, 132, y + 12);
    textStyle(NORMAL);
    textSize(14);
    fill(90);
    text(m.time, 132, y + 40);
    text(m.where, 132, y + 58);
    fill(...DARKPINK);
    textStyle(BOLD);
    text(m.count + " fans joined", 132, y + 78);
    if (sel) {
      noStroke();
      fill(...DARKPINK);
      circle(338, y + 54, 28);
      stroke(255);
      strokeWeight(3);
      noFill();
      polyline([[330, y + 54], [336, y + 60], [347, y + 47]]);
      noStroke();
    }
    addButton(24, y, 342, 108, () => (selectedMeetup = i));
  }

  primaryButton("Join this meetup  →", 24, 720, 342, 56, () => (page = 3));
}

// ---------- SCREEN 3: CONFIRMATION ----------
function drawConfirm() {
  const c = concerts[selectedConcert];
  const m = meetups[selectedMeetup];
  header("See you soon,\n" + c.fandom + "!", "", 28, 30);
  avatar(c.key, 332, 66, 84);

  noStroke();
  for (let i = 0; i < 14; i++) {
    const x = (i * 97) % 390;
    const y = ((frameCount * (1 + (i % 3)) * 0.8 + i * 53) % 300) + 130;
    fill(...(i % 2 ? PINK : DARKPINK), 160);
    heart(x, y, 10 + (i % 3) * 4);
  }

  card(24, 250, 342, 280, false);
  fill(...DARK);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(22);
  text(m.title, 44, 272, 300);
  textStyle(NORMAL);
  textSize(15);
  fill(90);
  text("Concert:  " + c.artist, 44, 340);
  text("Venue:  " + c.venue, 44, 370);
  text("Date:  " + c.date, 44, 400);
  text("Time:  " + m.time, 44, 430);
  text("Meet at:  " + m.where, 44, 460);
  fill(...DARKPINK);
  textStyle(BOLD);
  text((m.count + 1) + " fans will be there!", 44, 496);

  primaryButton("Start over", 24, 720, 342, 56, () => {
    page = 0;
    selectedConcert = 0;
    selectedMeetup = 0;
  });
}

// ---------- SHARED UI ----------
function header(title, sub, size = 28, ty = 40) {
  noStroke();
  fill(...DARKPINK);
  rect(0, 0, 390, 130);
  fill(...PINK);
  circle(360, 20, 120);
  fill(255);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(size);
  text(title, 24, ty);
  textStyle(NORMAL);
  textSize(14);
  text(sub, 24, 84);
}

function card(x, y, w, h, selected) {
  fill(255);
  stroke(selected ? color(...PINK) : color(235, 215, 228));
  strokeWeight(selected ? 3 : 1);
  rect(x, y, w, h, 14);
  noStroke();
}

function primaryButton(label, x, y, w, h, fn) {
  const hover = MX() > x && MX() < x + w && MY() > y && MY() < y + h;
  noStroke();
  fill(...(hover ? [255, 110, 185] : DARKPINK));
  rect(x, y, w, h, 28);
  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(17);
  text(label, x + w / 2, y + h / 2);
  addButton(x, y, w, h, fn);
}

function drawProgress() {
  for (let i = 0; i < 4; i++) {
    noStroke();
    fill(...(i === page ? DARKPINK : [225, 200, 215]));
    circle(165 + i * 20, 808, i === page ? 12 : 8);
  }
}

function heart(x, y, s) {
  beginShape();
  vertex(x, y + s / 4);
  bezierVertex(x, y - s / 2, x - s, y - s / 2, x - s, y + s / 4);
  bezierVertex(x - s, y + s, x, y + s * 1.2, x, y + s * 1.5);
  bezierVertex(x, y + s * 1.2, x + s, y + s, x + s, y + s / 4);
  bezierVertex(x + s, y - s / 2, x, y - s / 2, x, y + s / 4);
  endShape(CLOSE);
}

function polyline(pts) {
  beginShape();
  for (const p of pts) vertex(p[0], p[1]);
  endShape();
}

// ---------- CLICK HANDLING ----------
function MX() { return mouseX / S; }
function MY() { return mouseY / S; }

function addButton(x, y, w, h, fn) {
  buttons.push({ x, y, w, h, fn });
}

function overAnyButton() {
  return buttons.some(
    (b) => MX() > b.x && MX() < b.x + b.w && MY() > b.y && MY() < b.y + b.h
  );
}

function mousePressed() {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (MX() > b.x && MX() < b.x + b.w && MY() > b.y && MY() < b.y + b.h) {
      b.fn();
      break;
    }
  }
}

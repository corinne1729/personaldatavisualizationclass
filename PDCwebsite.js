let table;
let dateMenu;
let selectedDay = 0;

let images = [];
let dots = [];
let ads = [];
let popups = [];

let phoneAlert;

let startTime = 0;
let walkTime = 18000;

let showIntro = true;

let nextAdTime = 1500;
let adGap = 1500;

let phoneStepLimit = 0; // 0 = every day gets the message
let phonePromptAt = 2 / 3;
let showPhoneMessage = false;
let phoneAnswered = false;
let phoneOff = false;

async function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("sketch-holder");
  canvas.style("display", "block");
  canvas.style("position", "fixed");
  canvas.style("top", "0");
  canvas.style("left", "0");
  select("body").style("margin", "0");
  select("body").style("overflow", "hidden");

  rectMode(CENTER);
  imageMode(CENTER);

  for (let i = 1; i <= 10; i++) {
    images.push(await loadImage(i + ".png"));
  }

  phoneAlert = await loadSound("phonealert.mp3");
  table = await loadTable("PDC.csv", ",", "header");

  dateMenu = createSelect();
  dateMenu.parent("controls");
  dateMenu.style("position", "fixed");
  dateMenu.style("top", "10px");
  dateMenu.style("left", "10px");
  dateMenu.style("z-index", "10");
  for (let i = 0; i < table.getRowCount(); i++) {
    dateMenu.option(table.getString(i, "Date"), i);
  }
  dateMenu.changed(changeDay);

  makeDay();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  if (!table) return;

  if (showIntro) {
    drawIntro();
    return;
  }

  let elapsed = millis() - startTime;
  let progress = constrain(elapsed / walkTime, 0, 1);
  let visibleDots = floor(dots.length * progress);
  let steps = getSteps(selectedDay);

  // new ad, each one comes faster
  if (!phoneOff && elapsed < walkTime && elapsed > nextAdTime) {
    ads.push({
      x: random(110, width - 110),
      y: random(110, height - 110),
      img: random(images),
      closed: false
    });
    phoneAlert.play();
    adGap = max(250, adGap * 0.8);
    nextAdTime = nextAdTime + adGap;
  }

  if (steps > phoneStepLimit && progress >= phonePromptAt && !phoneAnswered) {
    showPhoneMessage = true;
  }

  // background turns red as ads pile up
  let redAmount = constrain((ads.length - 2) / 10, 0, 1);
  if (phoneOff) redAmount = 0;
  let bg = lerpColor(color(20, 23, 25), color(220, 20, 20), redAmount);
  background(bg);
  select("body").style("background", bg.toString());

  // walking dots
  noStroke();
  fill(90, 210, 170);
  for (let i = 0; i < visibleDots; i++) {
    ellipse(dots[i].x, dots[i].y, 18, 18);
  }

  // ads
  if (!phoneOff) {
    for (let ad of ads) {
      if (!ad.closed) {
        fill(235);
        rect(ad.x, ad.y, 220, 220);
        image(ad.img, ad.x, ad.y, 200, 200);
      }
    }
  }

  // pop-ups
  if (!phoneOff) {
    for (let p of popups) {
      let age = elapsed - p.start;
      if (age > 0 && age < 4000 && !p.closed) {
        fill(235);
        rect(p.x, p.y, 300, 300);
        fill(100, 220, 165);
        rect(p.x, p.y - 136, 300, 28);
        fill(13, 23, 25);
        textAlign(LEFT);
        textSize(16);
        text("AD", p.x - 140, p.y - 130);
        image(p.img, p.x, p.y + 14, 260, 260);
      }
    }
  }

  // text
  fill(220, 240, 225);
  textAlign(LEFT);
  textSize(13);
  text("DAILY WALKING JOURNEY", 35, 75);
  textSize(26);
  text(steps.toLocaleString() + " STEPS", 35, 115);
  textSize(14);
  text(table.getString(selectedDay, "Date"), 35, 140);
  textSize(11);
  text("click an ad to close it", 35, 205);

  // power off message
  if (showPhoneMessage) {
    fill(235);
    rect(width / 2, height / 2, width, height);

    fill(100, 220, 165);
    rect(width / 2, 30, width, 60);

    fill(13, 23, 25);
    textAlign(CENTER, CENTER);
    textSize(20);
    text("NOTIFICATION", width / 2, 30);

    textSize(46);
    text("Do you want to power\nyour phone off?", width / 2, height * 0.27);

    // feeling text in the middle
    textSize(22);
    text(
      "Feeling: overwhelmed.\n" +
      "Every ad seemed to know exactly where I was, " +
      "constantly analyzing my location to decide what to show me next.",
      width / 2, height * 0.5, 700, 180
    );

    fill(100, 220, 165);
    rect(width / 2 - 200, height * 0.76, 340, 90);
    rect(width / 2 + 200, height * 0.76, 340, 90);

    fill(13, 23, 25);
    textSize(26);
    text("Yes, power off", width / 2 - 200, height * 0.76);
    text("Not now", width / 2 + 200, height * 0.76);
  }
}

function drawIntro() {
  background(20, 23, 25);
  select("body").style("background", "rgb(20, 23, 25)");

  // bobbing dots
  noStroke();
  fill(90, 210, 170);
  for (let i = 0; i < 15; i++) {
    let bob = sin(frameCount * 0.05 + i * 0.5) * 12;
    ellipse(width / 2 - 385 + i * 55, height * 0.92 + bob, 18, 18);
  }

  textAlign(CENTER, CENTER);
  fill(100, 220, 165);
  textSize(14);
  text("A TWO MONTH STEP DIARY", width / 2, height * 0.14);

  fill(220, 240, 225);
  textSize(54);
  text("DAILY WALKING JOURNEY", width / 2, height * 0.23);

  fill(100, 220, 165);
  rect(width / 2, height * 0.31, 80, 3);

  fill(220, 240, 225);
  textSize(20);
  text(
    "Explore two months of my daily steps and see how technology followed me every step of the way.\n\n" +
    "Use the dropdown to pick a date, then watch my path unfold as I walk.\n\n" +
    "Click on the ads to make them disappear.",
    width / 2, height * 0.53, 640, 240
  );

  fill(100, 220, 165);
  rect(width / 2, height * 0.78, 200, 56, 28);
  fill(13, 23, 25);
  textSize(20);
  text("BEGIN", width / 2, height * 0.78);
}

function getSteps(row) {
  return Number(table.getString(row, "Daily Steps").replace(/,/g, ""));
}

function makeDay() {
  dots = [];
  ads = [];
  popups = [];

  nextAdTime = 1500;
  adGap = 1500;
  showPhoneMessage = false;
  phoneAnswered = false;
  phoneOff = false;

  let steps = getSteps(selectedDay);

  // walk: one dot per 100 steps, turning a little every 20 dots
  let x = random(100, width - 100);
  let y = random(200, height - 50);
  let angle = random(TWO_PI);
  let turn = 0;

  for (let i = 0; i < steps / 100; i++) {
    dots.push({ x: x, y: y });

    if (i % 20 == 0) {
      turn = random(-0.4, 0.4);
    }
    angle = angle + turn;

    x = x + cos(angle) * 22;
    y = y + sin(angle) * 22;

    // at an edge, turn toward the middle
    if (x < 40 || x > width - 40 || y < 130 || y > height - 40) {
      angle = atan2(height / 2 - y, width / 2 - x);
      x = constrain(x, 40, width - 40);
      y = constrain(y, 130, height - 40);
    }
  }

  // one pop-up per 500 steps
  for (let i = 0; i < steps / 500; i++) {
    popups.push({
      start: random(1500, walkTime - 4000),
      x: random(150, width - 150),
      y: random(150, height - 150),
      img: random(images),
      closed: false
    });
  }

  startTime = millis();
}

function mousePressed() {
  userStartAudio();

  // begin button
  if (showIntro) {
    if (abs(mouseX - width / 2) < 100 && abs(mouseY - height * 0.78) < 28) {
      showIntro = false;
      makeDay();
    }
    return;
  }

  // power off buttons
  if (showPhoneMessage) {
    if (abs(mouseX - (width / 2 - 200)) < 170 && abs(mouseY - height * 0.76) < 45) {
      phoneOff = true;
      phoneAnswered = true;
      showPhoneMessage = false;
      ads = [];
      popups = [];
    }
    if (abs(mouseX - (width / 2 + 200)) < 170 && abs(mouseY - height * 0.76) < 45) {
      phoneAnswered = true;
      showPhoneMessage = false;
    }
    return;
  }

  // close the top ad that was clicked
  for (let i = ads.length - 1; i >= 0; i--) {
    if (!ads[i].closed && abs(mouseX - ads[i].x) < 110 && abs(mouseY - ads[i].y) < 110) {
      ads[i].closed = true;
      return;
    }
  }

  // close a pop-up
  for (let p of popups) {
    if (abs(mouseX - p.x) < 150 && abs(mouseY - p.y) < 150) {
      p.closed = true;
    }
  }
}

function changeDay() {
  selectedDay = Number(dateMenu.value());
  showIntro = false;
  makeDay();
}

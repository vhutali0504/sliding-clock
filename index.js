const NUM_DIGITS = 10;
let prevDigits = [-1, -1, -1, -1, -1, -1];
let itemHeight = 0;
let winHeight = 0;
let offset = 0;

function readDimensions() {
  const style = getComputedStyle(document.documentElement);
  itemHeight = parseFloat(style.getPropertyValue('--item-h'));
  winHeight = parseFloat(style.getPropertyValue('--win-h'));
  offset = (winHeight / 2) - (itemHeight / 2);
}

function buildRails() {
  for (let i = 0; i < 6; i++) {
    const rail = document.getElementById(`rail-${i}`);
    for (let n = 0; n < NUM_DIGITS; n++) {
      const div = document.createElement('div');
      div.className = 'rail-number';
      div.textContent = n;
      rail.appendChild(div);
    }
  }
}

function translateY(digit) {
  return offset - digit * itemHeight;
}

function setDigit(index, digit, animate) {
  const rail = document.getElementById(`rail-${index}`);
  if (!animate) {
    rail.style.transition = 'none';
    requestAnimationFrame(() => {
      rail.style.transform = `translateY(${translateY(digit)}px)`;
      requestAnimationFrame(() => {
        rail.style.transition = '';
      });
    });
  } else {
    rail.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    rail.style.transform = `translateY(${translateY(digit)}px)`;
  }
}

function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');

  const digits = (h + m + s).split('').map(Number);

  digits.forEach((digit, i) => {
    const prev = prevDigits[i];
    const changed = digit !== prev;

    if (changed) {
      setDigit(i, digit, prev !== -1);
      prevDigits[i] = digit;
    }
  });

  const dateEl = document.getElementById('date');
  dateEl.textContent = now.toLocaleDateString('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function init() {
  readDimensions();
  buildRails();

  // set initial positions instantly (no animation)
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const digits = (h + m + s).split('').map(Number);

  digits.forEach((digit, i) => {
    const rail = document.getElementById(`rail-${i}`);
    rail.style.transition = 'none';
    rail.style.transform = `translateY(${translateY(digit)}px)`;
    prevDigits[i] = digit;
  });

  const dateEl = document.getElementById('date');
  dateEl.textContent = now.toLocaleDateString('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // align updates to the exact second tick
  const delay = 1000 - (Date.now() % 1000);
  setTimeout(() => {
    updateClock();
    setInterval(updateClock, 1000);
  }, delay);
}

window.addEventListener('resize', () => {
  readDimensions();
  prevDigits.fill(-1);
  updateClock();
});


// =====================
// SCREENSAVER BEHAVIOUR
// =====================
let idleTimer = null;
const IDLE_TIME = 30000; // 30 seconds — change this to whatever you want

function enterScreensaver() {
  document.body.classList.add('screensaver');
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen();
  }
}

function exitScreensaver() {
  document.body.classList.remove('screensaver');
  resetIdleTimer();
}

function resetIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(enterScreensaver, IDLE_TIME);
}

// listen for any user activity
['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'].forEach(event => {
  document.addEventListener(event, exitScreensaver);
});

// start the idle timer immediately
resetIdleTimer();



init();
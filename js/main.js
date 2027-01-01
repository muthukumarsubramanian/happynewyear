import { Show, countdown, drawStars, makeStars } from './fireworks.js';
import { lanterns, skylineSvg } from './figures.js';
import { createStroll } from './stroll.js';
import { LOCAL, MESSAGES, RTL, localLanguage, matchLanguage, pickDifferent } from './messages.js';

const $ = (id) => document.getElementById(id);
const ctx = $('fireworks').getContext('2d');
const starCtx = $('stars').getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const show = new Show({ onBurst: boom });
// Fixed drawings from figures.js, never visitor input.
$('skyline').innerHTML = skylineSvg();
$('lanterns').innerHTML = lanterns();
const stroll = createStroll($('family'), $('released'), window.gsap);
let stars = [];
const shareUrl = document.querySelector('link[rel=canonical]').href;
const params = new URLSearchParams(location.search);
// ?lang=ta picks the language by hand
const language = matchLanguage(params.get('lang'))
  ?? localLanguage(navigator.languages, Intl.DateTimeFormat().resolvedOptions().timeZone);
let lastMessage;
let audio = null;
let soundOn = false;
let celebrating = false;
let nextLaunch = 0;

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  for (const c of [ctx, starCtx]) {
    c.canvas.width = Math.round(innerWidth * ratio);
    c.canvas.height = Math.round(innerHeight * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  stars = makeStars(innerWidth, innerHeight);
  drawStars(starCtx, stars, innerWidth, innerHeight, 0);
  show.resize(innerWidth, innerHeight);
  stroll.resize();
  if (calm.matches && celebrating) still();
}

// One frozen picture for people who ask their device for less motion.
function still() {
  show.sparks = [];
  show.explode(show.width * 0.2, show.height * 0.2, 'peony', '#fb7185');
  show.explode(show.width * 0.8, show.height * 0.16, 'peony', '#22d3ee');
  for (let i = 0; i < 24; i++) show.step(1 / 40);
  show.draw(ctx);
}

let last = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.04);
  last = now;
  if (celebrating) {
    nextLaunch -= dt;
    if (nextLaunch <= 0) {
      show.launch();
      nextLaunch = 0.35 + Math.random() * 0.75;
    }
  }
  show.step(dt);
  show.draw(ctx);
  drawStars(starCtx, stars, innerWidth, innerHeight, now / 1000);
  requestAnimationFrame(frame);
}

// A different wish on every load and replay, remembered only on this device.
function chooseWords() {
  let previous = lastMessage;
  try { previous ??= Number(localStorage.getItem('lastMessage') ?? NaN); } catch { /* storage blocked */ }
  lastMessage = pickDifferent(MESSAGES.length, previous);
  try { localStorage.setItem('lastMessage', lastMessage); } catch { /* storage blocked */ }
  $('message').textContent = MESSAGES[lastMessage];

  $('local').hidden = !language;
  if (!language) return;
  $('local').textContent = LOCAL[language];
  $('local').lang = language;
  $('local').dir = RTL.includes(language) ? 'rtl' : 'ltr';
}

async function play() {
  chooseWords();
  celebrating = false;
  show.sparks = [];
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  document.body.className = '';
  void document.body.offsetWidth; // restart the CSS animations
  document.body.className = 'counting';
  scrollTo(0, 0);
  await countdown(3, (n) => {
    const digit = $('digit').cloneNode();
    digit.textContent = n;
    $('digit').replaceWith(digit);
  });
  document.body.className = 'revealed';
  celebrating = true;
  if (calm.matches) return still();
  stroll.start();
  for (const [x, y] of [[0.5, 0.14], [0.16, 0.3], [0.84, 0.26]]) show.explode(show.width * x, show.height * y, 'peony');
  salvo(5);
}

function salvo(count) {
  for (let i = 0; i < count; i++) setTimeout(() => { if (celebrating) show.launch(); }, i * 170);
}

// Soft synthesized thud, so there is no audio file to download.
function boom(position) {
  if (!soundOn || !audio) return;
  const length = 0.9;
  const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320 + Math.random() * 300;
  const gain = audio.createGain();
  gain.gain.value = 0.5;
  source.connect(filter).connect(gain);
  if (audio.createStereoPanner) {
    const pan = audio.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, position * 2 - 1)) * 0.7;
    gain.connect(pan).connect(audio.destination);
  } else gain.connect(audio.destination);
  source.start();
}

// Browsers only allow sound after a tap, so it starts off.
$('sound').addEventListener('click', () => {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  soundOn = !soundOn;
  $('sound').textContent = soundOn ? 'Sound off' : 'Sound on';
});

if (calm.matches) $('more').hidden = true;
$('more').addEventListener('click', () => salvo(9));
$('replay').addEventListener('click', play);

$('family').addEventListener('click', () => {
  if (calm.matches) return;
  stroll.cheer();
  salvo(3);
});

$('share').addEventListener('click', async () => {
  if (navigator.share) {
    try { await navigator.share({ title: document.title, url: shareUrl }); } catch { /* share sheet closed */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    $('share').textContent = 'Link copied';
  } catch {
    $('share').textContent = 'Copy failed';
  }
  setTimeout(() => { $('share').textContent = 'Share'; }, 2000);
});

document.addEventListener('click', (e) => {
  if (celebrating && !calm.matches && !e.target.closest('button')) show.launch(e.clientX, e.clientY);
});

// Opened without ?v=: show the full link, so copying the address shares the same one.
params.set('v', new URL(shareUrl).searchParams.get('v'));
history.replaceState(null, '', `?${params}`);

addEventListener('resize', resize);
resize();
if (!calm.matches) requestAnimationFrame((now) => { last = now; frame(now); });

// Opened in a background tab: hold the countdown until someone is looking.
if (document.hidden) document.addEventListener('visibilitychange', play, { once: true });
else play();

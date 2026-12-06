/* 《她学会了》单页叙事
 * 滚动驱动：监控换画面 → 突脸 → 门外 → 推门 → 相册 → 监控相册
 */
'use strict';

const $ = s => document.querySelector(s);
const clamp01 = v => Math.min(1, Math.max(0, v));

/* 进度：元素顶部进入视口时为 0，元素底部离开时为 1 */
function progress(el) {
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  if (total <= 0) return clamp01(-r.top / window.innerHeight);
  return clamp01((-r.top) / total);
}

/* ── 监控：按进度切画面 ── */
const camSec = $('#s-cam');
const feed2 = $('#feed2');
const feedImgs = [...feed2.querySelectorAll('.feed-img')];
const clock2 = $('#clock2');
const cap = $('#cap');

const CUTS = [
  { at: 0.00, img: 0, t: '23:41', cap: '客厅' },
  { at: 0.22, img: 1, t: '01:03', cap: '客厅' },
  { at: 0.42, img: 2, t: '02:12', cap: '客厅' },
  { at: 0.60, img: 3, t: '02:47', cap: '客厅' },
  { at: 0.78, img: 4, t: '03:10', cap: '客厅' },
];
let curFeed = -1;

function setFeed(i) {
  if (i === curFeed) return;
  curFeed = i;
  feedImgs.forEach((el, k) => el.classList.toggle('on', k === i));
}

/* ── 突脸 ── */
const jumpSec = $('#s-jump');
let jumpDone = false;
function maybeJump() {
  if (jumpDone) return;
  const r = jumpSec.getBoundingClientRect();
  if (r.top < window.innerHeight * 0.5) {
    jumpDone = true;
    jumpSec.classList.add('play');
  }
}
/* ── 门 ── */
const doorSec = $('#s-door');
const doorImg = doorSec.querySelector('.door-img');
const seam = $('#seam');
const flash = $('#flash');
const doorHint = $('#doorHint');
const endSec = $('#s-end');
const line = $('#line');
let endShown = false;

/* ── 相册 ── */
const polaroids = [...document.querySelectorAll('.polaroid')];
function revealPolaroids() {
  const vh = window.innerHeight;
  polaroids.forEach(p => {
    if (p.classList.contains('in')) return;
    if (p.getBoundingClientRect().top < vh * 0.86) p.classList.add('in');
  });
}

/* ── 她的一句话 ── */
function maybeLine() {
  if (endShown) return;
  if (endSec.getBoundingClientRect().top < window.innerHeight * 0.35) {
    endShown = true;
    setTimeout(() => line.classList.add('show'), 700);
  }
}

/* ── 开场提示 ── */
const hint = $('#hint');
const introSec = $('#s-intro');

/* ── 监控相册 ── */
const reelBtn = $('#reelBtn');
const reelGrid = $('#reelGrid');
reelBtn.addEventListener('click', () => {
  const open = reelGrid.classList.toggle('open');
  reelBtn.textContent = open ? '收起' : '监控相册';
  if (open) reelGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

/* ── 主循环 ── */
let ticking = false;
function update() {
  ticking = false;
  const y = window.scrollY;
  const vh = window.innerHeight;

  // 开场提示淡出
  if (hint) hint.style.opacity = String(clamp01(1 - y / (vh * 0.4)));

  // 监控切图
  const p = progress(camSec);
  let idx = 0;
  for (let i = 0; i < CUTS.length; i++) if (p >= CUTS[i].at) idx = i;
  setFeed(CUTS[idx].img);
  clock2.textContent = CUTS[idx].t;
  cap.textContent = CUTS[idx].cap;


  maybeJump();
  revealPolaroids();

  // 她的一句话：按章节进度淡入
  const ep = progress(endSec);
  const lo = clamp01((ep - 0.04) / 0.18);
  line.style.opacity = String(lo);
  line.style.transform = `translateY(${((1 - lo) * 12).toFixed(1)}px)`;

  // 门：推进 + 光溢出
  const dp = progress(doorSec);
  const scale = 1 + dp * 0.22;
  doorImg.style.transform = `scale(${scale})`;
  seam.style.opacity = String(0.35 + clamp01(dp / 0.7) * 0.65);
  seam.style.transform = `scaleY(${(1 + dp * 3).toFixed(2)})`;
  const fp = clamp01((dp - 0.72) / 0.28);
  flash.style.opacity = String(fp);
  flash.style.transform = `scale(${(1 + fp * 1.1).toFixed(3)})`;
  doorHint.style.opacity = String(clamp01(1 - dp * 2.4));
}

function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
update();


document.documentElement.classList.add('js');

// header takes the ink of the chapter under it
const bar = document.getElementById('bar');
const chapters = [...document.querySelectorAll('.chapter')];
function inkUnderBar() {
  const y = bar.offsetHeight / 2;
  const ch = chapters.find(c => { const r = c.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (ch) bar.dataset.ink = ch.dataset.ink || 'dark';
}
addEventListener('scroll', inkUnderBar, { passive: true });
inkUnderBar();

// the glaze picker recolours its chapter and the bowl
const GLAZES = {
  azulejo: { ink: 'dark', note: 'Azulejo. The cobalt blue of the tiled chapel walls up the hill, pooling darker where the glaze runs thick. Glossy, food safe.', finish: 'Glossy', temp: '1240 °C', clay: 'Stoneware' },
  verde: { ink: 'dark', note: 'Vinho Verde. A bright, glassy green, the colour of the young wine stacked on the quay below Miragaia. Glossy, food safe, best on porcelain.', finish: 'Glossy', temp: '1240 °C', clay: 'Porcelain' },
  granito: { ink: 'light', note: 'Granito. Speckled grey like the granite steps of the old town. Dry and stony to the touch, made for the outside of pieces.', finish: 'Dry matte', temp: '1220 °C', clay: 'Red stoneware' },
  porto: { ink: 'light', note: 'Porto. A deep tawny red that turns almost black at the rim, like a glass of Port held to the light. Satin, food safe.', finish: 'Satin', temp: '1240 °C', clay: 'Stoneware' },
};
const glazes = document.getElementById('glazes');
const radios = [...glazes.querySelectorAll('[role="radio"]')];
function pick(g, focus) {
  const d = GLAZES[g];
  glazes.dataset.glaze = g;
  glazes.dataset.ink = d.ink;
  radios.forEach(b => { const on = b.dataset.g === g; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  glazes.querySelector('.glaze-note').textContent = d.note;
  for (const k of ['finish', 'temp', 'clay']) glazes.querySelector(`[data-k="${k}"]`).textContent = d[k];
  inkUnderBar();
}
radios.forEach((b, i) => {
  b.addEventListener('click', () => pick(b.dataset.g));
  b.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); pick(radios[(i + step + radios.length) % radios.length].dataset.g, true); }
  });
});
pick('verde');
window.pickGlaze = pick; // used by the showreel recorder

// entrances: heading, then text, then picture, once per section
const parts = 'h2, .intro-2 p, .glaze-pick, .glaze-note, .glaze-facts, .bowl-wrap, .stages, .price-foot, .faq-list details, .book, .book-notes, .cell, .tile, .caption, .foot-cols, .foot-last';
document.querySelectorAll('section, footer').forEach(sec => {
  sec.querySelectorAll(parts).forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms'); });
});
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// booking opens an email with the details filled in
document.getElementById('book').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `Hi Kiln 22,\n\nI'd like to book a wheel taster.\n\nName: ${f.get('name')}\nEmail: ${f.get('email')}\n`;
  location.href = `mailto:hello@kiln22.pt?subject=${encodeURIComponent('Taster booking')}&body=${encodeURIComponent(body)}`;
});

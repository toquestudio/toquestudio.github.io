// As cenas curtas rodam com ponteiro ou foco. No toque, uma vez por capa.
// O áudio da Sonora só é ativado na demonstração, pelo próprio visitante.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const cards = [...document.querySelectorAll('.project')];
  const modal = document.getElementById('preview');
  const orla = document.getElementById('card-orla');
  // A segunda casa começa totalmente recortada. Prepare a foto antes de abrir a transição.
  const houseReady = orla.querySelector('.other-house').decode().then(() => true, () => false);
  const seen = new Set();
  let active;
  let finish;
  let pointer;

  const eq = document.querySelector('.equalizer');
  for (let i = 0; i < 34; i++) {
    const bar = document.createElement('i');
    bar.style.setProperty('--delay', (i * 10) + 'ms');
    bar.style.setProperty('--peak', (.17 + Math.abs(Math.sin(i * .37) * Math.cos(i * .22)) * .81).toFixed(2));
    eq.append(bar);
  }

  function stop() {
    clearTimeout(finish);
    if (!active) return;
    active.classList.remove('playing');
    active.querySelectorAll('video').forEach(video => {
      video.pause();
      if (video.readyState) video.currentTime = 0;
    });
    active = null;
  }

  async function play(card, automatic = false) {
    if (reduce.matches || modal.open || document.hidden || card === active || card.hidden) return;
    if (navigator.connection?.saveData && card.querySelector('video')) return;
    stop();
    active = card;
    if (card === orla && (!(await houseReady) || active !== card)) return;
    const videos = card.querySelectorAll('video');
    if (!videos.length) card.classList.add('playing');
    videos.forEach(video => {
      if (!video.hasAttribute('src')) video.src = 'media/loops/' + video.dataset.clip + '-h264.mp4';
      video.play().then(() => {
        if (active === card) card.classList.add('playing');
        else video.pause();
      }).catch(() => { /* Economia de dados ou autoplay indisponível. A capa segue clicável. */ });
    });
    if (card !== orla || automatic) finish = setTimeout(stop, videos.length ? 4400 : 3000);
  }

  // Em telas de toque, a maioria da ficha precisa estar visível.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target;
      if (!entry.isIntersecting && active === card) stop();
      if (!hover.matches && entry.intersectionRatio >= .52 && !seen.has(card) && !reduce.matches && !modal.open && !document.hidden) {
        seen.add(card);
        play(card, true);
      }
    }
  }, { threshold: [0,.52] });
  for (const card of cards) {
    observer.observe(card);
    card.addEventListener('pointerenter', event => {
      if (!hover.matches || event.pointerType === 'touch') return;
      clearTimeout(pointer);
      if (card === orla) play(card);
      else pointer = setTimeout(() => play(card), 120);
    });
    card.addEventListener('pointerleave', () => {
      clearTimeout(pointer);
      if (active === card && hover.matches) stop();
    });
    card.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) play(card);
    });
    card.addEventListener('focusout', event => {
      if (active === card && !card.contains(event.relatedTarget)) stop();
    });
  }
  function suspend() {
    clearTimeout(pointer);
    stop();
  }
  document.querySelector('.filters').addEventListener('click', suspend);
  modal.addEventListener('beforetoggle', suspend);
  document.addEventListener('visibilitychange', suspend);
  window.addEventListener('pagehide', suspend);
  reduce.addEventListener('change', suspend);
})();

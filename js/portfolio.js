const hero = document.querySelector('.hero');
const slides = [...hero.querySelectorAll('.slides img')];
const current = hero.querySelector('.current a');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.22, .72, .16, 1)';
let index = 0;

// A miniatura usa a mesma captura do projeto, já reduzida para o carrossel.
function advance(step) {
  const previous = slides[index];
  index = (index + step + slides.length) % slides.length;
  const slide = slides[index];
  const project = document.getElementById('card-' + slide.dataset.project);
  const action = project.querySelector('.demo');

  slides.forEach(image => image.getAnimations().forEach(animation => animation.cancel()));
  previous.classList.remove('active');
  slide.classList.add('active');
  current.href = action.href;
  current.querySelector('img').src = 'media/previas/' + slide.dataset.project + '-mini.webp';
  current.querySelector('span').textContent = project.querySelector('.caption strong').textContent;
  current.querySelector('small').firstChild.textContent = action.firstChild.textContent;
  hero.querySelector('.index span').textContent = String(index + 1).padStart(2, '0');
  hero.querySelector('.index i').style.setProperty('--offset', index * 100 + '%');
  if (reducedMotion.matches) return;

  const cut = step > 0
    ? 'polygon(112% 0, 112% 0, 100% 100%, 100% 100%)'
    : 'polygon(0 0, 0 0, -12% 100%, -12% 100%)';
  previous.animate([{opacity: 1}, {opacity: 1, offset: .32}, {opacity: 0}], 700);
  slide.animate([
    { clipPath: cut, zIndex: 1, transform: 'scale(1.07)' },
    { clipPath: 'polygon(0 0, 112% 0, 100% 100%, -12% 100%)', zIndex: 1, transform: 'scale(1)' }
  ], { duration: 700, easing: ease });
  [...current.children].forEach((part, i) => {
    part.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 390, delay: i * 40, easing: ease, fill: 'backwards' });
  });
}
hero.querySelectorAll('.arrows button').forEach((button, i) => {
  button.addEventListener('click', () => advance(i ? 1 : -1));
});
hero.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') advance(-1);
  if (event.key === 'ArrowRight') advance(1);
});
let touch;
hero.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
hero.addEventListener('touchend', event => {
  if (!touch) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.clientX;
  if (Math.abs(dx) > Math.max(55, Math.abs(end.clientY - touch.clientY) * 2)) advance(dx < 0 ? 1 : -1);
  touch = null;
});

const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('.project')];
filters.hidden = false;
filters.addEventListener('click', event => {
  const active = event.target.closest('button');
  if (!active || active.getAttribute('aria-pressed') === 'true') return;
  const previous = new Map();
  if (!reducedMotion.matches) {
    projects.forEach(project => {
      project.getAnimations().forEach(animation => animation.cancel());
      if (!project.hidden) previous.set(project, project.getBoundingClientRect());
    });
  }
  const key = active.dataset.filter;
  filters.querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', String(btn === active)));
  projects.forEach(project => {
    project.hidden = key !== 'todos' && !project.dataset.category.split(' ').includes(key);
  });
  const visible = projects.filter(project => !project.hidden);
  const count = visible.length;
  if (!reducedMotion.matches) {
    // Registra a posição antes e depois do filtro. A rolagem continua nativa.
    const ends = visible.map(project => project.getBoundingClientRect());
    visible.forEach((project, i) => {
      const start = previous.get(project);
      const end = ends[i];
      const near = start && Math.abs(start.top - end.top) < innerHeight;
      if (near && start.left === end.left && start.top === end.top) return;
      const from = near
        ? { transform: 'translate(' + (start.left - end.left) + 'px,' + (start.top - end.top) + 'px)' }
        : { transform: 'translateY(18px)', opacity: 0 };
      project.animate([from, { transform: 'none', opacity: 1 }],
        { duration: 450, delay: Math.min(i * 45, 145), easing: ease, fill: 'backwards' });
    });
  }
  document.getElementById('results').textContent = count === 1 ? '1 projeto' : count + ' projetos';
});

const modal = document.getElementById('preview');
const body = modal.querySelector('.preview-body');
const groups = {
  kiln: {
    title: 'Kiln 22',
    text: 'Landing page para um ateliê de cerâmica no Porto. Experimente trocar a cor do esmalte.',
    clips: [['kiln', 'Animação do seletor de esmaltes']]
  },
  rega: {
    title: 'Rega',
    text: 'Estudo de interface para lembrar de regar as plantas.',
    clips: [['rega', 'Tela inicial do app Rega']]
  },
  fio: {
    title: 'Fio Barbearia',
    text: 'Reel de 20 segundos para uma barbearia. Roteiro, animação, edição e efeitos sonoros.',
    clips: [['fio', 'Reel da Fio Barbearia']],
    full: true
  }
};
document.querySelectorAll('[data-preview]').forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.preview;
    const {title, text, clips, full} = groups[key];
    modal.querySelector('h2').textContent = title;
    modal.querySelector('p').textContent = text;
    modal.querySelector('a[href^="casos"]').hidden = key !== 'rega';
    modal.querySelector('a[href^="kiln"]').hidden = key !== 'kiln';
    for (const [id, name] of clips) {
      const figure = document.createElement('figure');
      const video = document.createElement('video');
      video.controls = video.playsInline = true;
      // O vídeo completo toca uma vez, com som. Os trechos repetem mudos.
      video.muted = video.loop = !full;
      video.autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      video.setAttribute('aria-label', name);
      video.poster = 'media/' + (full ? 'videos/' : 'loops/') + id + '-poster.webp';
      video.src = full ? 'media/videos/' + id + '.mp4' : 'media/loops/' + id + '-h264.mp4';
      figure.append(video);
      body.append(figure);
    }
    modal.showModal();
    modal.scrollTop = 0;
  });
});
modal.addEventListener('close', () => body.replaceChildren());
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
});

function openProcess() {
  if (location.hash === '#processo') document.getElementById('processo').open = true;
}
addEventListener('hashchange', openProcess);
openProcess();

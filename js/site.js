(() => {
  const whatsapp = '5551996629828';
  const assuntos = {
    geral: 'conversar sobre um projeto',
    orcamento: 'um orçamento para o meu projeto',
    video: 'um orçamento para um vídeo de lançamento',
    reel: 'um orçamento para um reel',
    site: 'um orçamento para uma landing page',
    app: 'um orçamento para um app Android'
  };
  document.querySelectorAll('[data-wa]').forEach(link => {
    const texto = link.dataset.modelo
      ? 'Oi, Mateus! Vi o projeto ' + link.dataset.modelo + ' e queria um orçamento para um ' + (link.dataset.wa === 'app' ? 'app' : 'site') + ' nessa linha.'
      : 'Oi, Mateus! Vi seu portfólio e queria ' + assuntos[link.dataset.wa] + '.';
    link.href = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(texto);
    link.target = '_blank';
    link.rel = 'noopener';
  });

  // Depois que a página rola até a seção, o endereço volta a ficar limpo.
  const limpar = () => setTimeout(() => {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  }, 100);
  addEventListener('load', () => {
    if (!location.hash) return;
    // Vindo de outra página, posiciona sem animação antes de limpar.
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    limpar();
  });
  addEventListener('hashchange', limpar);

  const menu = document.querySelector('.nav');
  const toggle = document.querySelector('.toggle');
  if (!toggle) return;
  function setOpen(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', event => {
    const open = !menu.classList.contains('open');
    setOpen(open);
    if (open && !event.detail) menu.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.querySelector('.top').addEventListener('focusout', event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  });
})();

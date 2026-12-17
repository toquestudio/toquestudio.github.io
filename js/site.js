// Mateus Silva · Toque Studio. Sem bibliotecas.
(() => {
  // Número do WhatsApp só com dígitos, com 55 e o DDD. Exemplo: '5511999999999'.
  // Enquanto estiver vazio, os botões de WhatsApp abrem o e-mail.
  const WHATSAPP = '5551996629828';
  const MENSAGENS = {
    geral: 'Oi, Mateus! Vi seu portfólio e queria conversar.',
    video: 'Oi, Mateus! Vi seu portfólio e queria conversar sobre um vídeo.',
    site: 'Oi, Mateus! Vi seu portfólio e queria conversar sobre um site.',
    app: 'Oi, Mateus! Vi seu portfólio e queria conversar sobre um app Android.'
  };
  if (WHATSAPP) {
    document.querySelectorAll('[data-wa]').forEach((a) => {
      const texto = MENSAGENS[a.dataset.wa] || MENSAGENS.geral;
      a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const tocar = (v) => { const p = v.play(); if (p) p.catch(() => {}); };

  // Vídeos sem som tocam quando aparecem na tela e param quando saem.
  // Com "reduzir movimento" ligado, nada começa sozinho.
  const automaticos = [...document.querySelectorAll('video[data-auto]')];
  const decidir = (v) => {
    if (v.dataset.visivel && !calmo.matches && !v.dataset.pausadoPorVoce) tocar(v);
    else if (!v.paused && (!v.dataset.visivel || !v.dataset.tocadoPorVoce)) v.pause();
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        e.target.dataset.visivel = e.isIntersecting ? '1' : '';
        decidir(e.target);
      }
    }, { rootMargin: '120px 0px' });
    automaticos.forEach((v) => io.observe(v));
  }
  calmo.addEventListener('change', () => automaticos.forEach(decidir));

  const raiz = document.documentElement;
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  const comMovimento = () => !calmo.matches;

  // Largura da barra de rolagem, para as faixas de borda a borda não passarem dela.
  const barra = () => raiz.style.setProperty('--sb', `${innerWidth - raiz.clientWidth}px`);
  barra();
  addEventListener('resize', barra);

  // Abertura de tela cheia: qualquer toque, tecla ou rolagem pula.
  if (raiz.classList.contains('com-abertura')) {
    const eventos = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    const largar = () => eventos.forEach((ev) => removeEventListener(ev, pular));
    const pular = () => { raiz.classList.add('pular'); largar(); };
    eventos.forEach((ev) => addEventListener(ev, pular, { passive: true }));
    setTimeout(largar, 1400);
  }

  // A página inteira troca para a cor da seção que está no meio da tela.
  const zonas = [...document.querySelectorAll('[data-cor]')];
  if (zonas.length && 'IntersectionObserver' in window) {
    const cores = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) document.body.dataset.cor = e.target.dataset.cor;
    }, { rootMargin: '-46% 0px -53% 0px' });
    zonas.forEach((z) => cores.observe(z));
  }

  // Clicar no trabalho de uma porta abre o case dele (os links de texto continuam lá).
  document.querySelectorAll('[data-case]').forEach((m) => m.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    location.href = m.dataset.case;
  }));

  // Cursor: um ponto que segue o mouse e vira um rótulo em cima dos trabalhos.
  if (fino.matches && comMovimento()) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor fora';
    cursor.setAttribute('aria-hidden', 'true');
    const bola = document.createElement('span');
    cursor.append(bola);
    document.body.append(cursor);
    let x = -100, y = -100, cx = -100, cy = -100, quadroCursor = 0;
    const mover = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      quadroCursor = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(mover) : 0;
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (cursor.classList.contains('fora')) { cx = x; cy = y; cursor.classList.remove('fora'); }
      if (!quadroCursor) quadroCursor = requestAnimationFrame(mover);
    }, { passive: true });
    raiz.addEventListener('mouseleave', () => cursor.classList.add('fora'));
    const estado = (el) => {
      const area = el.closest('[data-cursor]');
      if (area && area.dataset.cursor === 'nenhum') return ['some', ''];
      const ctrl = el.closest('a, button, [role="slider"], input, select, textarea, video[controls]');
      if (ctrl && ctrl !== area) return ['link', ''];
      if (area) return ['grande', area.dataset.cursor];
      return ['', ''];
    };
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const [classe, rotulo] = estado(e.target);
      cursor.classList.remove('link', 'grande', 'some');
      if (classe) cursor.classList.add(classe);
      bola.textContent = rotulo;
    });
  }

  // Botões que puxam um pouco na direção do mouse.
  if (fino.matches && comMovimento()) {
    document.querySelectorAll('.hero .btn, .contact .btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  // Serviços: a prévia do trabalho segue o mouse e inclina com a velocidade.
  const servicos = [...document.querySelectorAll('.service[data-capa]')];
  if (fino.matches && comMovimento() && servicos.length) {
    const previa = document.createElement('div');
    previa.className = 'previa';
    previa.setAttribute('aria-hidden', 'true');
    previa.innerHTML = '<div class="previa__caixa"><img alt=""><video muted loop playsinline></video></div>';
    document.body.append(previa);
    const img = previa.querySelector('img');
    const vid = previa.querySelector('video');
    let px = 0, py = 0, tx = 0, ty = 0, giro = 0, quadroPrevia = 0, ativo = null;
    const seguir = () => {
      const nx = px + (tx - px) * 0.16;
      giro += ((nx - px) * 0.9 - giro) * 0.2;
      px = nx;
      py += (ty - py) * 0.16;
      previa.style.transform = `translate(${px}px, ${py}px) rotate(${Math.max(-14, Math.min(14, giro))}deg)`;
      quadroPrevia = ativo || Math.abs(tx - px) + Math.abs(giro) > 0.3 ? requestAnimationFrame(seguir) : 0;
    };
    servicos.forEach((s) => {
      s.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (!previa.classList.contains('on')) { px = tx = e.clientX; py = ty = e.clientY; }
        ativo = s;
        previa.dataset.forma = s.dataset.forma;
        img.src = s.dataset.capa;
        if (s.dataset.previa) {
          if (!vid.src.endsWith(s.dataset.previa)) vid.src = s.dataset.previa;
          vid.style.visibility = '';
          tocar(vid);
        } else {
          vid.pause();
          vid.style.visibility = 'hidden';
        }
        previa.classList.add('on');
        if (!quadroPrevia) quadroPrevia = requestAnimationFrame(seguir);
      });
      s.addEventListener('pointermove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!quadroPrevia) quadroPrevia = requestAnimationFrame(seguir);
      });
      s.addEventListener('pointerleave', () => {
        ativo = null;
        previa.classList.remove('on');
        vid.pause();
      });
    });
  }

  // Botão de pausa de cada loop.
  document.querySelectorAll('[data-alterna]').forEach((b) => {
    const v = document.getElementById(b.dataset.alterna);
    const nome = b.dataset.nome;
    const sync = () => {
      const tocando = !v.paused;
      b.toggleAttribute('data-playing', tocando);
      b.setAttribute('aria-label', `${tocando ? 'Pausar' : 'Tocar'} ${nome}`);
    };
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    sync();
    b.addEventListener('click', () => {
      if (v.paused) {
        delete v.dataset.pausadoPorVoce;
        v.dataset.tocadoPorVoce = '1';
        tocar(v);
      } else {
        v.dataset.pausadoPorVoce = '1';
        v.pause();
      }
    });
  });

  // Títulos das seções e o contato: revelados uma vez, quando aparecem na tela.
  if (!calmo.matches && 'IntersectionObserver' in window) {
    const titulos = [...document.querySelectorAll('main h2')].filter((h) => !h.closest('[data-revela]'));
    titulos.forEach((h) => { h.innerHTML = `<span class="revela"><span class="revela__t">${h.innerHTML}</span></span>`; });
    const vistos = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('visto');
        vistos.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    [...titulos, ...document.querySelectorAll('[data-revela]')].forEach((el) => vistos.observe(el));
    document.documentElement.classList.add('mov');
    calmo.addEventListener('change', () => document.documentElement.classList.toggle('mov', !calmo.matches));
  }

  // Linha do tempo da página (só na inicial): cada seção é um clipe, a agulha segue a leitura.
  const partes = [['portas', 'Trabalhos'], ['processo', 'Processo'], ['servicos', 'Serviços'], ['sobre', 'Sobre'], ['contato', 'Contato']]
    .map(([id, nome]) => ({ el: document.getElementById(id), nome }))
    .filter((p) => p.el);
  const topo = document.querySelector('.hero');
  if (partes.length === 5 && topo && 'IntersectionObserver' in window) {
    const nav = document.createElement('nav');
    nav.className = 'linha';
    nav.setAttribute('aria-label', 'Linha do tempo da página');
    const trilha = document.createElement('div');
    trilha.className = 'linha__trilha';
    partes.forEach((p) => {
      p.a = document.createElement('a');
      p.a.href = `#${p.el.id}`;
      p.a.textContent = p.nome;
      trilha.append(p.a);
    });
    const ponta = document.createElement('span');
    ponta.className = 'linha__agulha';
    ponta.setAttribute('aria-hidden', 'true');
    trilha.append(ponta);
    nav.append(trilha);
    document.body.append(nav);

    let medidas = [];
    let atual = -1;
    let pedido = 0;
    const posicionar = () => {
      pedido = 0;
      if (!medidas.length) return;
      const leitura = scrollY + innerHeight * 0.45;
      let i = medidas.findIndex((m) => leitura < m.topo + m.alt);
      if (i < 0) i = medidas.length - 1;
      const m = medidas[i];
      const f = Math.max(0, Math.min(1, (leitura - m.topo) / m.alt));
      const a = partes[i].a;
      ponta.style.transform = `translateX(${a.offsetLeft + f * a.offsetWidth}px)`;
      if (i !== atual) {
        partes.forEach((p, j) => (j === i ? p.a.setAttribute('aria-current', 'true') : p.a.removeAttribute('aria-current')));
        atual = i;
      }
    };
    const medir = () => {
      medidas = partes.map((p) => {
        const r = p.el.getBoundingClientRect();
        return { topo: r.top + scrollY, alt: r.height };
      });
      partes.forEach((p, i) => { p.a.style.flexGrow = Math.round(medidas[i].alt); });
      posicionar();
    };
    addEventListener('scroll', () => { if (!pedido) pedido = requestAnimationFrame(posicionar); }, { passive: true });
    addEventListener('resize', medir);
    addEventListener('load', medir);
    if (document.fonts) document.fonts.ready.then(medir);
    medir();
    new IntersectionObserver(([e]) => {
      nav.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(topo);
  }

})();

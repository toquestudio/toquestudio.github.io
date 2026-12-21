const plantas = {
  jiboia: { nome: 'Jiboia', especie: 'Epipremnum aureum', lugar: 'Prateleira da cozinha', seca: 8, cada: 7, agua: '250 ml', luz: 'Indireta', ar: 'Média', nivel: 18 },
  costela: { nome: 'Costela-de-adão', especie: 'Monstera deliciosa', lugar: 'Sala', seca: 7, cada: 7, agua: '500 ml', luz: 'Indireta', ar: 'Alta', nivel: 24 },
  pavao: { nome: 'Maranta-pavão', especie: 'Goeppertia makoyana', lugar: 'Janela do quarto', seca: 5, cada: 5, agua: '200 ml', luz: 'Meia-sombra', ar: 'Alta', nivel: 21 },
  freddie: { nome: 'Calateia Freddie', especie: 'Goeppertia concinna', lugar: 'Banheiro', seca: 3, cada: 5, agua: '200 ml', luz: 'Meia-sombra', ar: 'Alta', nivel: 52 },
  espada: { nome: 'Espada-de-são-jorge', especie: 'Dracaena trifasciata', lugar: 'Corredor', seca: 9, cada: 14, agua: '150 ml', luz: 'Qualquer', ar: 'Baixa', nivel: 40 }
};
const deHoje = ['jiboia', 'costela', 'pavao'];
const regadas = new Set();

const desenhos = {
  gota: '<path d="M12 3c4 5 6 7.600 6 11a6 6 0 0 1-12 0c0-3.400 2-6 6-11Z"/>',
  ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  volta: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500m0 15V21M3 12h1.500m15 0H21M5.600 5.600l1.100 1.100m10.600 10.600 1.100 1.100m0-12.800-1.100 1.100M6.700 17.300l-1.100 1.100"/>',
  ar: '<path d="M4 9h10a2.500 2.500 0 1 0-2.500-2.500M4 13h14a2.500 2.500 0 1 1-2.500 2.500M4 17h6"/>',
  folha: '<path d="M12 20v-7m0 0c0-5-3-7-8-7 0 5 3 7 8 7Zm0-2c0-4 3-6 8-6 0 5-3 7-8 7"/>',
  agenda: '<path d="M5 6h14v14H5zM5 10.500h14M9 3.500V7m6-3.500V7"/>'
};
const icone = (nome, classe = '') => `<svg class="i ${classe}" viewBox="0 0 24 24" aria-hidden="true">${desenhos[nome]}</svg>`;
const foto = (id, mini) => `<img src="../media/rega/${id}${mini ? '-mini' : ''}.webp" alt="">`;
const marca = icone('gota', 'cheio agua') + icone('ok', 'ok');

const agora = new Date();
const daqui = n => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + n);
const data = (d, opcoes) => new Intl.DateTimeFormat('pt-BR', opcoes).format(d);
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
const porExtenso = n => maiuscula(data(daqui(n), { weekday: 'long', day: 'numeric', month: 'long' }));
const saudacao = agora.getHours() < 12 ? 'Bom dia' : agora.getHours() < 18 ? 'Boa tarde' : 'Boa noite';
const falta = id => plantas[id].cada - plantas[id].seca;

const linha = id => `<div class="linha">
  <button class="abre" data-abre="${id}">${foto(id, true)}<span>${plantas[id].nome}<small data-estado="${id}"></small></span></button>
  ${deHoje.includes(id) ? `<button class="gota" data-regar="${id}" aria-label="Regar ${plantas[id].nome}">${marca}</button>` : `<span class="prazo">${falta(id)} dias</span>`}
</div>`;
const tarefa = id => {
  const p = plantas[id], corpo = `${icone('gota', 'cheio')}<span>Regar ${p.nome}<small>${p.lugar} · ${p.agua}</small></span>`;
  return deHoje.includes(id)
    ? `<button class="tarefa" data-regar="${id}">${corpo}<i class="caixa">${icone('ok', 'ok')}</i></button>`
    : `<div class="tarefa">${corpo}</div>`;
};
const telas = {
  hoje: () => `<h3>${saudacao}, Ana</h3><span class="leve">${porExtenso(0)}</span>
    <div class="resumo"><b data-conta></b><span data-frase aria-live="polite"></span><div class="barras">${'<i></i>'.repeat(deHoje.length)}</div><button class="botao" data-todas></button></div>
    <h4>Para hoje</h4>${deHoje.map(linha).join('')}
    <h4>Próximas</h4>${['freddie', 'espada'].map(linha).join('')}`,
  plantas: () => `<h3>Minhas plantas</h3><span class="leve">${Object.keys(plantas).length} plantas em casa</span>
    <div class="grade">${Object.entries(plantas).map(([id, p]) => `<button data-abre="${id}">${foto(id)}<span>${p.nome}<small class="leve">${p.lugar}</small></span></button>`).join('')}</div>`,
  agenda: () => `<h3>Agenda</h3><span class="leve">${maiuscula(data(agora, { month: 'long', year: 'numeric' }))}</span>
    <div class="semana">${[0, 1, 2, 3, 4, 5, 6].map(n => `<div>${data(daqui(n), { weekday: 'short' }).slice(0, 3)}<b>${daqui(n).getDate()}</b><i class="${[0, 2, 5].includes(n) ? 'tem' : ''}"></i></div>`).join('')}</div>
    <h4>Hoje</h4>${deHoje.map(tarefa).join('')}
    <h4>${porExtenso(2)}</h4>${tarefa('freddie')}
    <h4>${porExtenso(5)}</h4>${tarefa('espada')}`,
  ficha: id => {
    const p = plantas[id];
    return `${foto(id)}<button class="volta" data-volta aria-label="Voltar">${icone('volta')}</button>
    <div class="folha"><h3>${p.nome}</h3><span class="leve"><i>${p.especie}</i> · ${p.lugar}</span>
      <div class="fatos"><div>${icone('gota', 'cheio')}${p.cada} dias<span class="leve">Água</span></div><div>${icone('sol')}${p.luz}<span class="leve">Luz</span></div><div>${icone('ar')}${p.ar}<span class="leve">Umidade</span></div></div>
      <div class="cartao"><div>Umidade da terra<em data-umidade="${id}"></em></div><div class="nivel"><i data-nivel="${id}"></i></div></div>
      <div class="cartao"><div>Quantidade<em>${p.agua}</em></div></div>
    </div>`;
  }
};
const abas = [['hoje', 'Hoje', 'gota'], ['plantas', 'Plantas', 'folha'], ['agenda', 'Agenda', 'agenda']];
const aparelhos = [...document.querySelectorAll('.aparelho')];

function abrir(aparelho, tela, id = 'jiboia', mover = true) {
  const visor = aparelho.querySelector('.visor');
  const ficha = tela === 'ficha';
  if (!ficha) aparelho.dataset.aba = tela;
  visor.querySelectorAll('.tela, .menu, .regar').forEach(el => el.remove());
  visor.insertAdjacentHTML('beforeend', `<div class="tela${ficha ? ' ficha' : ''}${mover ? ' entra' : ''}" tabindex="-1">${telas[tela](id)}</div>` + (ficha
    ? (deHoje.includes(id) ? `<button class="botao regar" data-regar="${id}">${marca}<span data-rotulo></span></button>` : '')
    : `<nav class="menu" aria-label="Telas do app">${abas.map(([k, nome, ic]) => `<button data-aba="${k}" ${k === tela ? 'aria-current="page"' : ''}><span>${icone(ic, k === tela && ic === 'gota' ? 'cheio' : '')}</span>${nome}</button>`).join('')}</nav>`));
  sincronizar();
  if (mover) visor.querySelector('.tela').focus({ preventScroll: true });
}

// Um só estado para os três aparelhos: só os trechos que mudam são atualizados.
function sincronizar() {
  const todos = (seletor, fn) => document.querySelectorAll(seletor).forEach(fn);
  const restam = deHoje.filter(id => !regadas.has(id)).length;
  todos('[data-regar]', el => {
    const feita = regadas.has(el.dataset.regar);
    el.setAttribute('aria-pressed', String(feita));
    const rotulo = el.querySelector('[data-rotulo]');
    if (rotulo) rotulo.textContent = feita ? 'Regada hoje' : 'Regar agora';
  });
  todos('[data-estado]', el => {
    const id = el.dataset.estado;
    el.textContent = regadas.has(id) ? 'Regada agora' : deHoje.includes(id) ? plantas[id].seca + ' dias sem água' : plantas[id].lugar;
  });
  todos('[data-conta]', el => { el.textContent = restam; });
  todos('[data-frase]', el => { el.textContent = restam > 1 ? 'plantas com sede hoje' : restam ? 'planta com sede hoje' : 'Todo mundo bebeu água'; });
  todos('.barras', el => [...el.children].forEach((barra, i) => barra.classList.toggle('on', i < deHoje.length - restam)));
  todos('[data-todas]', el => { el.innerHTML = restam ? icone('gota', 'cheio') + 'Regar todas' : 'Desfazer'; });
  todos('[data-umidade]', el => { const id = el.dataset.umidade; el.textContent = regadas.has(id) ? '92%, regada agora' : plantas[id].nivel + '%' + (deHoje.includes(id) ? ', regue hoje' : ''); });
  todos('[data-nivel]', el => { const id = el.dataset.nivel; el.style.width = (regadas.has(id) ? 92 : plantas[id].nivel) + '%'; });
}

aparelhos.forEach(aparelho => {
  aparelho.innerHTML = '<div class="visor"><div class="status" aria-hidden="true"><span>9:41</span><svg viewBox="0 0 44 14"><path d="M0 9h3v4H0zm4.500-3h3v7h-3zM9 3h3v10H9zM24 1c3 0 5.500 1 7.500 3L24 13 16.500 4C18.500 2 21 1 24 1ZM38 2h1.500V1h2v1H43v11h-5z"/></svg></div></div>';
  aparelho.dataset.aba = 'hoje';
  abrir(aparelho, aparelho.dataset.tela, 'jiboia', false);
  aparelho.addEventListener('click', event => {
    const alvo = event.target.closest('button');
    if (!alvo) return;
    const { regar, abre, aba, volta, todas } = alvo.dataset;
    if (regar) regadas.has(regar) ? regadas.delete(regar) : regadas.add(regar);
    if (todas !== undefined) {
      const completo = deHoje.every(id => regadas.has(id));
      deHoje.forEach(id => completo ? regadas.delete(id) : regadas.add(id));
    }
    if (abre) return abrir(aparelho, 'ficha', abre);
    if (aba) return abrir(aparelho, aba);
    if (volta !== undefined) return abrir(aparelho, aparelho.dataset.aba);
    sincronizar();
  });
});

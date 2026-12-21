const notas = {
  telha: ['Telha', 'Vermelho de ferro, brilhante. Escurece onde o esmalte escorre.'],
  azulejo: ['Azulejo', 'Azul de cobalto, brilhante. Fica mais fundo nas marcas do torno.'],
  mata: ['Mata', 'Verde de cobre, brilhante. Clareia perto da borda.'],
  cinza: ['Cinza', 'Feito com cinza de lenha. Claro, quente e nunca igual ao anterior.']
};
const secao = document.getElementById('esmaltes');
const foto = secao.querySelector('.foto');
const botoes = [...secao.querySelectorAll('[data-cor]')];
const campoCor = document.getElementById('cor');
const etiqueta = document.getElementById('etiqueta');
let pedido = 0;

// Cada esmalte é uma camada transparente sobre a mesma foto. Só baixa quando alguém se interessa por ele.
const camadas = {};
function camada(cor) {
  if (!camadas[cor]) {
    const img = new Image();
    img.alt = '';
    img.sizes = 'max(100vw, 167svh)';
    img.srcset = '../media/kiln/' + cor + '.webp 1672w, ../media/kiln/' + cor + '-grande.webp 2508w';
    camadas[cor] = img;
  }
  return camadas[cor];
}
async function escolher(cor) {
  const vez = ++pedido;
  botoes.forEach(botao => botao.setAttribute('aria-pressed', String(botao.dataset.cor === cor)));
  secao.querySelector('.nota strong').textContent = notas[cor][0];
  secao.querySelector('.nota span').textContent = notas[cor][1];
  campoCor.value = cor;
  etiqueta.hidden = true;
  const img = camada(cor);
  try { await img.decode(); } catch { return; }
  if (vez !== pedido || foto.querySelector('img:last-of-type') === img) return;
  foto.querySelectorAll('.entra').forEach(anterior => anterior.classList.remove('entra'));
  foto.append(img);
  img.classList.add('entra');
  const detalhe = document.querySelector('.esmalte');
  detalhe.sizes = img.sizes;
  detalhe.srcset = img.srcset;
  detalhe.hidden = false;
}
foto.addEventListener('animationend', event => {
  // A camada nova já cobriu tudo: as de baixo podem sair, menos a foto.
  if (!event.target.classList.contains('entra')) return;
  event.target.classList.remove('entra');
  while (foto.children.length > 2) foto.children[1].remove();
});
botoes.forEach(botao => {
  botao.addEventListener('click', () => escolher(botao.dataset.cor));
  botao.addEventListener('pointerenter', () => camada(botao.dataset.cor));
});

// Aulas de terça a sábado. O barro seca por dois dias, e o forno acende às quintas.
const dia = document.getElementById('dia');
const formato = opcoes => data => new Intl.DateTimeFormat('pt-BR', opcoes).format(data);
const longo = formato({ weekday: 'long', day: 'numeric', month: 'long' });
const curto = formato({ weekday: 'short', day: 'numeric', month: 'short' });
const somar = (data, n) => new Date(data.getFullYear(), data.getMonth(), data.getDate() + n);
for (let data = somar(new Date(), 1); dia.length < 8; data = somar(data, 1)) {
  const feriado = ['25/12', '1/1'].includes(data.getDate() + '/' + (data.getMonth() + 1));
  if (data.getDay() < 2 || feriado) continue;
  const opcao = new Option(curto(data).replaceAll('.', ''));
  opcao.dataset.data = data.getTime();
  dia.add(opcao);
}
function retirada(aula) {
  const seca = somar(aula, 2);
  const primeira = somar(seca, (4 - seca.getDay() + 7) % 7);
  return somar(primeira, 9); // segunda queima na quinta seguinte, retirada no sábado
}
const form = document.getElementById('reserva');
form.addEventListener('change', event => {
  etiqueta.hidden = true;
  if (event.target === campoCor) escolher(campoCor.value);
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const aula = new Date(+dia.selectedOptions[0].dataset.data);
  etiqueta.dataset.esmalte = campoCor.value;
  etiqueta.querySelector('strong').textContent = longo(retirada(aula));
  etiqueta.querySelector('.resumo').textContent = 'Aula em ' + longo(aula) + ', às ' + document.getElementById('hora').value + '. Esmalte ' + notas[campoCor.value][0] + '.';
  etiqueta.hidden = false;
  etiqueta.scrollIntoView({ block: 'nearest' });
});

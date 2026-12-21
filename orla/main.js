const gallery = document.getElementById('galeria');
const photos = [...gallery.querySelectorAll('img')];
const links = [...document.querySelectorAll('.works a')];
const stories = [
  { area: 340, title: document.querySelector('#casa h2').textContent, text: document.querySelector('.story').textContent },
  { area: 215, title: 'Uma sala do tamanho do horizonte.', text: 'Os caixilhos deslizam para dentro das paredes e abrem a sala para o Atlântico. O mesmo piso de madeira segue até o deque, onde a cobertura termina e começa o jardim de restinga.' },
  { area: 175, title: 'Um pátio à sombra de uma só árvore.', text: 'A planta acompanha a copa de uma árvore que já crescia no terreno. Paredes de terra delimitam o pátio e protegem as passagens do sol forte do cerrado.' }
];
const reference = document.getElementById('referencia');
let active = 0;
function show(index) {
  active = (index + stories.length) % stories.length;
  const story = stories[active];
  photos.forEach((photo, i) => {
    photo.setAttribute('aria-hidden', String(i !== active));
    if (i === active) links[i].setAttribute('aria-current', 'true');
    else links[i].removeAttribute('aria-current');
  });
  gallery.querySelector('h1').textContent = reference.options[active].textContent;
  gallery.querySelector('.caption p').textContent = links[active].querySelector('small').textContent + '  ·  ' + story.area + ' m²';
  gallery.querySelector('.counter').textContent = '0' + (active + 1) + ' / 03';
  document.querySelector('#casa h2').textContent = story.title;
  document.querySelector('.story').textContent = story.text;
  if (!reference.dataset.edited) {
    reference.selectedIndex = active;
    document.getElementById('resumo').hidden = true;
  }
}
links.forEach((link,i) => link.addEventListener('click', () => show(i)));
gallery.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => show(active + (i ? 1 : -1))));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') show(active - 1);
  if (event.key === 'ArrowRight') show(active + 1);
});

const form = document.getElementById('brief');
const result = document.getElementById('resumo');
const text = result.querySelector('p');
const statusLabel = result.querySelector('span');
form.addEventListener('change', event => {
  if (event.target === reference) reference.dataset.edited = '1';
  result.hidden = true;
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const type = document.getElementById('tipo').value.toLowerCase();
  const area = document.getElementById('area').value.toLowerCase();
  const size = area === 'a definir' ? 'Ainda vou definir a área.' : 'Penso em uma área ' + (area.startsWith('até') ? 'de ' : '') + area + '.';
  text.textContent = 'Quero ' + type + '. ' + size + ' Minha referência é a ' + reference.value + ', da Orla Arquitetura.';
  statusLabel.textContent = '';
  result.hidden = false;
  result.scrollIntoView({ block: 'nearest' });
});
result.querySelector('button').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(text.textContent);
    statusLabel.textContent = 'Resumo copiado.';
  } catch {
    getSelection().selectAllChildren(text);
    statusLabel.textContent = 'Use a opção Copiar do seu dispositivo.';
  }
});

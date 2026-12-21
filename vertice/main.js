const pass = document.querySelector('dialog');
const form = document.getElementById('build');
const input = document.getElementById('name');
const runner = pass.querySelector('.runner');
const edit = pass.querySelector('.edit');
function editName() {
  runner.textContent = '';
  form.hidden = false;
  edit.hidden = true;
  input.focus();
}
document.querySelectorAll('.options button').forEach(button => {
  button.addEventListener('click', () => {
    const when = button.querySelector('span:last-of-type');
    pass.querySelector('h2').textContent = button.querySelector('strong').textContent;
    pass.querySelector('.location').textContent = when.firstChild.textContent + ' · ' + when.querySelector('small').textContent;
    pass.showModal();
    editName();
  });
});
input.addEventListener('input', () => input.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!input.value.trim()) {
    input.setCustomValidity('Digite um nome.');
    input.reportValidity();
    return;
  }
  runner.textContent = input.value.trim();
  form.hidden = true;
  edit.hidden = false;
  edit.focus();
});
edit.addEventListener('click', editName);

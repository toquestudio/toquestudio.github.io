// Uma pequena sequência original. Os perfis alteram a mesma execução, sem reiniciar a faixa.
const play = document.getElementById('play');
const statusText = document.getElementById('status');
const modes = [...document.querySelectorAll('.modes button')];
const profiles = [
  { low: 0, high: 0, label: 'Equilíbrio entre os graves, os médios e os agudos.' },
  { low: 8, high: -4, label: 'Os graves ganham peso. Acompanhe o pulso do baixo.' },
  { low: -5, high: 8, label: 'As notas mais agudas se destacam sobre a base.' }
];
let context, low, high, analyser, timer, frame, next, step;
let selected = 0;
const wave = document.querySelector('.wave');
const bars = Array.from({length: 56}, (_, i) => {
  const bar = document.createElement('i');
  bar.style.setProperty('--size', .06 + .6 * Math.abs(Math.sin(i * .25) * Math.cos(i * .72)));
  wave.append(bar);
  return bar;
});
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const samples = new Uint8Array(512);
function draw() {
  if (calm.matches) {
    bars.forEach(bar => bar.style.transform = '');
    return;
  }
  analyser.getByteTimeDomainData(samples);
  bars.forEach((bar,i) => {
    const value = Math.abs(samples[i * 9] - 128);
    bar.style.transform = 'scaleY(' + Math.min(.04 + value / 27, 1) + ')';
  });
  frame = requestAnimationFrame(draw);
}
function profile(index) {
  selected = index;
  const setting = profiles[index];
  statusText.textContent = setting.label;
  modes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  if (!context) return;
  low.gain.setTargetAtTime(setting.low, context.currentTime, .04);
  high.gain.setTargetAtTime(setting.high, context.currentTime, .04);
}
modes.forEach((button,i) => button.addEventListener('click', () => profile(i)));
function note(midi, time, length, level, type) {
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  volume.gain.setValueAtTime(0, time);
  volume.gain.linearRampToValueAtTime(level, time + .018);
  volume.gain.exponentialRampToValueAtTime(.0001, time + length);
  oscillator.connect(volume).connect(low);
  oscillator.start(time);
  oscillator.stop(time + length);
}
const chords = [[38,57,60,64,65],[34,53,57,60,62],[41,57,60,64,67],[36,55,59,62,64]];
const pattern = [1,2,4,3,2,4,3,2];
function schedule() {
  if (next < context.currentTime) next = context.currentTime + .02;
  while (next < context.currentTime + .15) {
    const chord = chords[Math.floor(step / 8) % chords.length];
    const key = chord[pattern[step % 8]];
    if (step % 4 === 0) note(chord[0], next, 1.7, .115, 'sine');
    note(key, next, 1.1, .055, 'triangle');
    note(key + 24, next, .38, .018, 'sine');
    next += .278;
    step++;
  }
}
function createAudio() {
  context = new AudioContext();
  low = context.createBiquadFilter();
  low.type = 'lowshelf';
  low.frequency.value = 175;
  high = context.createBiquadFilter();
  high.type = 'highshelf';
  high.frequency.value = 850;
  analyser = context.createAnalyser();
  analyser.fftSize = samples.length;
  low.connect(high).connect(analyser).connect(context.destination);
  profile(selected);
  step = 0;
  next = context.currentTime + .03;
}
async function setPlaying(on) {
  play.disabled = true;
  try {
    if (!context) createAudio();
    clearInterval(timer);
    cancelAnimationFrame(frame);
    if (on) {
      await context.resume();
      schedule();
      timer = setInterval(schedule, 55);
      draw();
    } else {
      await context.suspend();
      bars.forEach(bar => bar.style.transform = '');
    }
    play.setAttribute('aria-pressed', String(on));
    play.setAttribute('aria-label', on ? 'Pausar faixa' : 'Reproduzir faixa');
    play.closest('.player').classList.toggle('playing', on);
  } catch {
    statusText.textContent = 'Não foi possível iniciar o áudio neste navegador.';
  } finally {
    play.disabled = false;
  }
}
play.addEventListener('click', () => setPlaying(play.getAttribute('aria-pressed') === 'false'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && context?.state === 'running') setPlaying(false);
});

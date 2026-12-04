const zap = m => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
document.querySelectorAll('[data-wa]').forEach(a => a.href = zap('Olá, Johellen! Vim pela sua LinkPage e quero reservar o meu momento 💅 Pode me passar os horários disponíveis e os valores?'));

const f = document.getElementById('f'), abrir = document.getElementById('abrir');
const hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
f.data.min = hoje.toISOString().slice(0, 10);
document.querySelectorAll('[data-servico]').forEach(a => a.addEventListener('click', () => {
  f.querySelector(`[name=servico][value="${a.dataset.servico}"]`).checked = true; abrir.hidden = true;
}));
f.addEventListener('input', () => abrir.hidden = true);
f.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  abrir.href = zap(`Olá, Johellen! Vim pela sua LinkPage e gostaria de um agendamento.

${[['Nome', d.nome], ['Telefone', d.tel], ['Serviço', d.servico], ['Data', d.data && d.data.split('-').reverse().join('/')], ['Turno', d.turno]]
  .filter(([, v]) => v && v.trim()).map(([k, v]) => `*${k}:* ${v.trim()}`).join('\n')}`);
  abrir.hidden = false; // reserva caso o navegador bloqueie a abertura
  window.open(abrir.href, '_blank', 'noopener');
});

/* revela as seções ao rolar */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('v'); io.unobserve(e.target) } }), {threshold: .08});
document.querySelectorAll('.r').forEach(el => io.observe(el));

const VIDEOS = Array.from({length: 9}, (_, i) => `v/v${i + 1}`);
/* carrossel: vídeo da vez em destaque, laterais em blur */
(() => {
  const flow = document.querySelector('.flow'), dots = document.querySelector('.dots');
  let cur = 0, seen = false, sound = false, x = null, swiped = false;
  const S = VIDEOS.map((src, i) => {
    const d = document.createElement('div'); d.className = 'slide';
    d.innerHTML = `<video data-src="${src}.mp4" poster="${src}.jpg" playsinline loop muted preload="none"></video><span class="snd">🔇 toque para ouvir</span>`;
    d.onclick = () => {
      if (swiped) return;
      if (i !== cur) return go(i);
      sound = !sound; play();
    };
    flow.appendChild(d); dots.appendChild(document.createElement('i')); return d;
  });
  function play() {
    S.forEach((s, i) => {
      const v = s.querySelector('video');
      if (i !== cur || !seen) return v.pause();
      if (!v.src) v.src = v.dataset.src;
      v.muted = !sound;
      v.play().catch(() => {});
      s.querySelector('.snd').textContent = sound ? '🔊 som ligado' : '🔇 toque para ouvir';
    });
  }
  function go(n) {
    const t = S.length; cur = (n + t) % t;
    S.forEach((s, i) => {
      s.className = 'slide' + (i === cur ? ' on' : i === (cur + 1) % t ? ' next' : i === (cur - 1 + t) % t ? ' prev' : '');
      dots.children[i].className = i === cur ? 'on' : '';
    });
    play();
  }
  document.querySelectorAll('#videos .nav button').forEach(b => b.onclick = () => go(cur + +b.dataset.d));
  flow.addEventListener('pointerdown', e => { x = e.clientX; swiped = false });
  flow.addEventListener('pointerup', e => {
    if (x !== null && Math.abs(e.clientX - x) > 40) { swiped = true; go(cur + (e.clientX < x ? 1 : -1)) }
    x = null;
  });
  flow.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1) });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; play() }, {threshold: .4}).observe(flow);
  go(0);
})();

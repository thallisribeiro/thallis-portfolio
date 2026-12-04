// Neve leve no fundo (canvas, ~60 flocos). Desliga com movimento reduzido e quando a aba some.
(function () {
  const c = document.getElementById('neve');
  if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x = c.getContext('2d');
  let w, h, flocos;
  const novo = (topo) => ({ x: Math.random() * w, y: topo ? -10 : Math.random() * h, r: 1 + Math.random() * 2.4, v: 0.3 + Math.random() * 0.9, d: Math.random() * 6.28 });
  function medir() { w = c.width = innerWidth; h = c.height = innerHeight; flocos = Array.from({ length: Math.min(70, Math.round(w / 8)) }, () => novo(false)); }
  medir(); addEventListener('resize', medir);
  (function quadro() {
    if (!document.hidden) {
      x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.75)';
      for (const f of flocos) {
        f.y += f.v; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
        if (f.y > h + 5) Object.assign(f, novo(true));
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.29); x.fill();
      }
    }
    requestAnimationFrame(quadro);
  })();
})();

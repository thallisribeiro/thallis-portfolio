// Tela de "lendo" da consulta de CNPJ (09/10/2026). Antes o botão só trocava pra "Lendo o PNCP…" e a página
// ficava parada; o Thallis pediu algo dinâmico, com cara de startup e de IA, e sem dizer que é só o PNCP.
//
// Um cartão escuro com o radar girando e as etapas da leitura acendendo uma a uma. As etapas são o que a
// consulta faz de verdade, e os números saem da própria página (o "{{ABERTAS}} licitações abertas hoje" da
// abertura) ou não aparecem: nada de contador inventado.
//
// "Mais de 70 sistemas de compra": o snapshot das abertas de 09/10 tinha editais publicados por 74 sistemas
// (campo `plataforma`: Compras.gov.br 10 mil, Portal de Compras Públicas 3,4 mil, Licitar Digital, BLL,
// Licitanet, BNC…). Se cair abaixo de 70, trocar o texto.
//
// Uso:
//   const lendo = LCCarregando.iniciar(elementoQueVemDepois, { cnpj, abertas });
//   ... await lendo.pronto();   // fecha as etapas rápido e some (sem tempo mínimo)
//   ... lendo.falhou();         // some na hora
(function () {
  if (window.LCCarregando) return;
  const SISTEMAS = ['Compras.gov.br', 'Portal de Compras Públicas', 'Licitar Digital', 'BLL', 'Licitanet', 'BNC', 'BBMNET', 'ComprasBR', 'Licitações-e'];
  // Sem tempo mínimo (09/10/2026, 21h): com 2,4 s o relatório saía 2,3 s depois da resposta (antes 0,2 s), e na home
  // a parte de quem consultou e viu o relatório caiu de 94% pra ~70% na mesma tarde. O cartão fica só enquanto a
  // resposta não chega.
  const MINIMO_MS = 0;
  const PASSO_MS = 620;
  // A/B da "/" (21/11/2026, Thallis: "ser mais lenta pra pessoa ler o que ta acontecendo e ter uma impressao q é realmente
  // personalizada pra ela"): com <html data-carregando="lento">, a consulta do CNPJ acende uma etapa a cada 1,2 s e só some
  // depois da última ficar acesa um passo (7,2 s). As outras esperas (Pix, radar) seguem rápidas.
  const LENTO = { passo: 1200, minimo: 7200 };
  const quieto = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => Number(n).toLocaleString('pt-BR');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const CSS = `
.lc-lendo{--lt:var(--tinta,#0E1B2E);--lo:var(--laranja,#E0500F);--lz:#3DDC97;background:radial-gradient(120% 140% at 0% 0%,#16294A 0%,var(--lt) 55%,#091322 100%);color:#E8EDF5;border-radius:12px;padding:20px 18px 16px;position:relative;overflow:hidden;font-family:var(--corpo,system-ui,sans-serif);box-shadow:0 18px 50px -20px rgba(14,27,46,.55);animation:lcEntra .35s cubic-bezier(.2,.8,.2,1)}
.lc-lendo *{box-sizing:border-box}
.lc-lendo:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:22px 22px;pointer-events:none}
.lc-cab{display:flex;align-items:center;gap:14px;position:relative}
.lc-radar{width:54px;height:54px;border-radius:50%;flex:none;position:relative;background:radial-gradient(circle,rgba(224,80,15,.18) 0 28%,transparent 29% 48%,rgba(224,80,15,.14) 49% 50%,transparent 51% 72%,rgba(224,80,15,.12) 73% 74%,transparent 75%);border:1px solid rgba(224,80,15,.45)}
.lc-radar:after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(224,80,15,.75),rgba(224,80,15,0) 25%,transparent);animation:lcGira 1.6s linear infinite}
.lc-radar i{position:absolute;width:5px;height:5px;border-radius:50%;background:#FFB27A;box-shadow:0 0 8px #FF8A3D;animation:lcPisca 1.6s ease-in-out infinite}
.lc-tit{font:700 16px/1.25 var(--display,var(--corpo,system-ui,sans-serif));letter-spacing:-.01em}
.lc-sub{font:500 12px/1.3 var(--mono,ui-monospace,monospace);color:#9FB0C8;margin-top:3px;letter-spacing:.02em}
.lc-sub b{color:#FFB27A;font-weight:600}
.lc-passos{list-style:none;margin:16px 0 14px;padding:0;position:relative;display:grid;gap:9px}
.lc-passos li{display:grid;grid-template-columns:20px 1fr;gap:10px;align-items:start;font:500 14.5px/1.4 var(--corpo,system-ui,sans-serif);color:#5F7190;transition:color .25s}
.lc-passos li .lc-st{width:16px;height:16px;margin-top:2px;border-radius:50%;border:1.5px solid #3A4C69;position:relative}
.lc-passos li.ativo{color:#F3F6FA}
.lc-passos li.ativo .lc-st{border-color:var(--lo);border-top-color:transparent;animation:lcGira .8s linear infinite}
.lc-passos li.feito{color:#B9C6D8}
.lc-passos li.feito .lc-st{border-color:var(--lz);background:var(--lz)}
.lc-passos li.feito .lc-st:after{content:"";position:absolute;left:4.5px;top:1.5px;width:4px;height:8px;border:solid #0B2A1E;border-width:0 2px 2px 0;transform:rotate(45deg)}
.lc-num{font-family:var(--mono,ui-monospace,monospace);font-weight:600;color:#fff}
.lc-sis{display:block;font:500 12px/1.3 var(--mono,ui-monospace,monospace);color:#FFB27A;margin-top:3px;min-height:16px}
.lc-passos li:not(.ativo):not(.feito) .lc-sis{display:none}
.lc-barra{height:3px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden;position:relative}
.lc-barra b{display:block;height:100%;width:4%;background:linear-gradient(90deg,var(--lo),#FFB27A);border-radius:3px;transition:width .5s cubic-bezier(.3,.7,.3,1)}
.lc-pe{display:flex;justify-content:space-between;margin-top:8px;font:500 11px/1.2 var(--mono,ui-monospace,monospace);color:#6F819E;letter-spacing:.04em;text-transform:uppercase}
.lc-lendo.compacto{padding:16px 14px 12px}
.lc-lendo.compacto .lc-radar{width:42px;height:42px}
@keyframes lcGira{to{transform:rotate(360deg)}}
@keyframes lcPisca{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes lcEntra{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.lc-lendo,.lc-radar:after,.lc-radar i,.lc-passos li.ativo .lc-st{animation:none}}`;

  function estilo() {
    if (document.getElementById('lc-lendo-css')) return;
    const s = document.createElement('style');
    s.id = 'lc-lendo-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function iniciar(antes, opcoes = {}) {
    estilo();
    const comeco = Date.now();
    const abertas = Number(opcoes.abertas) || 0;
    const cnpj = String(opcoes.cnpj || '').replace(/\D/g, '');
    const cnpjFmt = cnpj.length === 14 ? cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : '';
    // Outras esperas (10/10/2026: "Montando o seu radar", "Gerando o seu Pix") passam as próprias etapas e o título.
    const proprias = Array.isArray(opcoes.passos) && opcoes.passos.length;
    // 26/11/2026 (Thallis): o A/B fechou com o lento na frente (75 × 65 pagos, relatório apareceu 96,1% × 96,8%); vale pra toda consulta.
    const lento = !proprias;
    const passoMs = lento ? LENTO.passo : PASSO_MS, minimoMs = lento ? LENTO.minimo : MINIMO_MS;
    const passos = proprias ? opcoes.passos.map(esc) : [
      'Lendo o CNPJ na Receita Federal',
      'Descobrindo o que a empresa vende',
      abertas ? `Varrendo <span class="lc-num" data-ate="${abertas}">${fmt(abertas)}</span> licitações abertas hoje` : 'Varrendo as licitações abertas hoje',
      'Em mais de 70 sistemas de compra<span class="lc-sis" aria-hidden="true"></span>',
      // 23/10/2026 (plano L1.G1.8): "nos últimos 3 meses" e a base chega com ~24 dias de atraso. Sem datas, que mostrariam o atraso.
      'Cruzando com 3 meses do que o governo comprou',
      'Montando o seu relatório',
    ];
    const el = document.createElement('div');
    el.className = `lc-lendo${opcoes.compacto ? ' compacto' : ''}${opcoes.classe ? ` ${opcoes.classe}` : ''}`;
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<div class="lc-cab"><div class="lc-radar" aria-hidden="true"><i style="left:62%;top:24%"></i><i style="left:28%;top:60%;animation-delay:.5s"></i><i style="left:70%;top:66%;animation-delay:1s"></i></div>
      <div><div class="lc-tit">${opcoes.titulo ? esc(opcoes.titulo) : `Analisando ${cnpjFmt ? 'o CNPJ' : 'a sua empresa'}`}</div><div class="lc-sub">${opcoes.sub ? esc(opcoes.sub) : `${cnpjFmt ? `<b>${esc(cnpjFmt)}</b> · ` : ''}leitura ao vivo`}</div></div></div>
      <ol class="lc-passos">${passos.map((p) => `<li><span class="lc-st" aria-hidden="true"></span><span>${p}</span></li>`).join('')}</ol>
      <div class="lc-barra" aria-hidden="true"><b></b></div>
      <div class="lc-pe" aria-hidden="true"><span>Radar LicitaCerta</span><span class="lc-pct">0%</span></div>`;
    antes.parentNode.insertBefore(el, antes);
    if (opcoes.rolar !== false && el.getBoundingClientRect().top > window.innerHeight * 0.75) el.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'center' });

    const itens = [...el.querySelectorAll('.lc-passos li')];
    const barra = el.querySelector('.lc-barra b');
    const pct = el.querySelector('.lc-pct');
    let atual = -1;
    const timers = [];
    const marcar = (i) => {
      itens.forEach((li, k) => { li.className = k < i ? 'feito' : k === i ? 'ativo' : ''; });
      const p = Math.round(Math.min(i, itens.length) / itens.length * 100);
      barra.style.width = `${Math.max(4, p)}%`;
      pct.textContent = `${p}%`;
      atual = i;
    };
    // O contador das abertas sobe até o número da página enquanto a etapa 3 está acesa.
    const contar = () => {
      const n = el.querySelector('.lc-num');
      if (!n) return;
      const ate = Number(n.dataset.ate);
      if (quieto()) { n.textContent = fmt(ate); return; }
      const t0 = performance.now();
      const passo = (t) => { const k = Math.min(1, (t - t0) / 900); n.textContent = fmt(Math.round(ate * (1 - Math.pow(1 - k, 3)))); if (k < 1 && el.isConnected) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    };
    // Os nomes dos sistemas passam um a um na etapa 4.
    let iSis = 0;
    const sis = el.querySelector('.lc-sis');
    const trocarSistema = () => { if (sis) sis.textContent = SISTEMAS[iSis++ % SISTEMAS.length]; };
    const relogioSis = setInterval(() => { if (atual === 3 || (atual > 3 && !sis.textContent)) trocarSistema(); }, 260);

    marcar(0);
    // Avança sozinho até a última etapa, que fica acesa até a resposta chegar.
    for (let i = 1; i < itens.length; i++) {
      timers.push(setTimeout(() => { if (atual < i) { marcar(i); if (i === 2) contar(); } }, i * passoMs));
    }

    const limpar = () => { timers.forEach(clearTimeout); clearInterval(relogioSis); };
    return {
      async pronto() {
        const falta = minimoMs - (Date.now() - comeco);
        if (falta > 0) await new Promise((r) => setTimeout(r, falta));
        limpar();
        for (let i = atual + 1; i <= itens.length; i++) {
          marcar(i);
          if (i === 2) contar();
          if (i === 3) trocarSistema();
          await new Promise((r) => setTimeout(r, quieto() ? 0 : 60));
        }
        await new Promise((r) => setTimeout(r, quieto() ? 0 : 120));
        el.remove();
      },
      falhou() { limpar(); el.remove(); },
    };
  }

  window.LCCarregando = { iniciar };
})();

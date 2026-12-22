// Barra "qual é o seu ramo?" (22/12/2026, Thallis): digita e procura em todos os CNAEs; sem digitar, a lista inteira.
// Os dados são o /ramos.json (gerar-busca-ramos.js), baixado só quando a pessoa abre. Uso no navegador:
//   LCBuscaRamo.montar(elemento, { dados: '/ramos.json', aoEscolher: ({ codigo, nome, mapeado }) => {} })
(function (raiz) {
  const sem = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cnae = (c) => `${c.slice(0, 4)}-${c.slice(4, 5)}/${c.slice(5)}`;

  // Todas as palavras digitadas têm de começar alguma palavra do ramo. Primeiro o apelido do ofício (eletricista,
  // gráfica), depois o nome, depois as palavras do dia a dia; em cada faixa, os ramos já mapeados na frente.
  function procurar(lista, texto) {
    const num = String(texto).replace(/\D/g, '');
    if (num.length >= 4 && !/[a-z]/i.test(texto)) return lista.filter(([c]) => c.startsWith(num));
    const termos = sem(texto).split(/\s+/).filter((t) => t.length > 1 && !['de', 'da', 'do', 'em', 'pra', 'para', 'com'].includes(t)).map((t) => (t.length > 4 ? t.replace(/s$/, '') : t));
    if (!termos.length) return lista;
    const achou = [];
    for (const l of lista) {
      const nome = ` ${sem(l[1])}`, apelido = ` ${l[4] ?? ''}`, tudo = `${nome} ${l[3]}${apelido}`;
      if (!termos.every((t) => tudo.includes(` ${t}`))) continue;
      const bate = (s) => termos.every((t) => s.includes(` ${t}`));
      achou.push([(bate(apelido) ? 0 : bate(nome) ? 2 : 4) + (l[2] ? 0 : 1), l]);
    }
    return achou.sort((a, b) => a[0] - b[0] || a[1][1].length - b[1][1].length).map(([, l]) => l);
  }

  async function montar(el, { dados = '/ramos.json', aoEscolher }) {
    el.innerHTML = `<div class="br"><label class="br-rot" for="br-campo">O que a sua empresa vende ou faz?</label>
      <input class="br-campo" id="br-campo" type="search" autocomplete="off" enterkeyhint="search" placeholder="Ex.: marmita, pintura" aria-controls="br-lista">
      <p class="br-conta" id="br-conta" role="status"></p><div class="br-lista" id="br-lista"></div></div>`;
    const campo = el.querySelector('.br-campo'), conta = el.querySelector('.br-conta'), caixa = el.querySelector('.br-lista');
    let lista = [];
    const pinta = () => {
      const r = procurar(lista, campo.value), n = r.length;
      conta.textContent = !campo.value.trim() ? `Todos os ${n.toLocaleString('pt-BR')} ramos, em ordem alfabética` : n ? `${n} ramo${n === 1 ? '' : 's'}` : 'Não achei com essa palavra. Tente o nome do produto ou do serviço.';
      caixa.hidden = !n; caixa.scrollTop = 0;
      caixa.innerHTML = r.map(([c, nome]) => `<button type="button" data-cnae="${c}"><span>${esc(nome)}</span><small>${cnae(c)}</small></button>`).join('');
    };
    campo.addEventListener('input', pinta);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (campo.value.trim()) caixa.querySelector('button')?.focus(); } });
    caixa.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const l = lista.find(([c]) => c === b.dataset.cnae); aoEscolher({ codigo: l[0], nome: l[1], mapeado: !!l[2] }); });
    conta.textContent = 'Abrindo a lista…';
    try { lista = await (await fetch(dados)).json(); pinta(); } catch { conta.textContent = 'A lista não abriu. Feche e abra de novo.'; }
    campo.focus({ preventScroll: true });
  }

  const CSS = `.br{margin:12px 0 16px}.br-rot{display:block;font-weight:650;margin-bottom:8px}
.br-campo{width:100%;min-height:56px;padding:0 16px;border:2px solid var(--tinta,#0C264E);border-radius:12px;background:#fff;color:inherit;font:500 18px/1.2 var(--corpo,inherit)}
.br-campo::placeholder{color:#5D6B82}.br-conta{margin:8px 0;font-size:14px;color:var(--grafite,#47566E)}
.br-lista{max-height:320px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--linha,#D7DEE8);border-radius:12px;background:#fff}
.br-lista button{display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;min-height:48px;padding:8px 16px;border:0;border-bottom:1px solid var(--linha,#D7DEE8);background:none;color:inherit;font:500 16px/1.3 var(--corpo,inherit);text-align:left;cursor:pointer;content-visibility:auto;contain-intrinsic-height:48px}
.br-lista button:last-child{border:0}.br-lista small{flex:none;font-size:14px;color:var(--grafite,#47566E);font-variant-numeric:tabular-nums}
.br-lista button:focus-visible{outline-offset:-3px}@media(hover:hover){.br-lista button:hover{background:#EFF2F8}}`;
  if (typeof document !== 'undefined') { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); raiz.LCBuscaRamo = { montar, procurar }; }
  if (typeof module !== 'undefined') module.exports = { procurar };
})(typeof window !== 'undefined' ? window : globalThis);

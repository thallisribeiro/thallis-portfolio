// Senhor Noel: 2 passos (nome/idade, foto) → prévia → o resto do pedido junto do Pix → entrega. Sem biblioteca.
// SN_API: endereço do servidor quando a página está em outro domínio (thallisribeiro.com.br/senhornoel); vazio = mesmo domínio.
(function () {
  const $ = (s) => document.querySelector(s);
  const API = window.SN_API || '';
  const form = $('#form'), erro = $('#erro'), passos = [...form.querySelectorAll('[data-passo]')];
  let passo = 1, fotos = [], estado = null, timer = null;
  const params = new URLSearchParams(location.search);
  const origem = params.get('utm_content') || params.get('utm_campaign') || '';

  function mostrarErro(m) { erro.textContent = m; erro.hidden = !m; if (m) erro.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  function irPasso(n) {
    passo = n;
    passos.forEach((f) => (f.hidden = Number(f.dataset.passo) !== n));
    $('#barra').style.transform = `scaleX(${n / 2})`;
    $('#voltar').hidden = n === 1;
    $('#seguir').textContent = n === 2 ? 'Ver a prévia grátis' : 'Continuar';
    mostrarErro('');
  }
  document.querySelectorAll('[data-ir-criar]').forEach((a) => a.addEventListener('click', () => { evento('ViewContent'); setTimeout(() => $('#nome')?.focus({ preventScroll: true }), 500); }));
  const variante = document.documentElement.dataset.variante || '';

  // começo rápido: o nome digitado no topo já entra no formulário e a pessoa segue da idade
  const comeco = $('#comeco');
  if (comeco) comeco.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#nomeRapido').value.trim();
    if (!/^[\p{L}][\p{L} '’.-]{0,39}$/u.test(n)) { $('#nomeRapido').focus(); $('#nomeRapido').setAttribute('aria-invalid', 'true'); $('#nomeRapido').placeholder = 'Escreva o nome dele aqui'; return; }
    $('#nome').value = n; evento('ViewContent', { content_name: 'comeco' });
    $('#criar').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('#idade').focus({ preventScroll: true }), 650);
  });
  // v3: botão desenhado de tocar o exemplo com som (sem os controles do navegador)
  document.querySelectorAll('[data-tocar]').forEach((b) => b.addEventListener('click', () => {
    const v = b.parentElement.querySelector('video'); v.muted = false; v.controls = true; v.play().catch(() => {}); b.hidden = true; evento('ViewContent', { content_name: 'exemplo' });
  }));
  // v1: tocar na TV abre o exemplo em tela cheia, com som
  const tela = $('#tela');
  if (tela) tela.addEventListener('click', () => {
    const v = tela.querySelector('video'); v.muted = false; v.loop = false; v.currentTime = 0; v.controls = true; v.play().catch(() => {});
    try { (v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen).call(v); } catch (x) {}
    evento('ViewContent', { content_name: 'exemplo' });
  });
  document.addEventListener('fullscreenchange', () => { const v = tela && tela.querySelector('video'); if (v && !document.fullscreenElement) { v.muted = true; v.loop = true; v.controls = false; v.play().catch(() => {}); } });

  // fotos: reduz no próprio celular (lado maior 1280, JPEG) antes de mandar
  function reduzir(arquivo) {
    return new Promise((ok, falha) => {
      const img = new Image(), url = URL.createObjectURL(arquivo);
      img.onload = () => {
        const k = Math.min(1, 1280 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => falha(new Error('Essa foto não abriu. Tente outra.'));
      img.src = url;
    });
  }
  function desenharFotos() {
    $('#fotos').innerHTML = '';
    fotos.forEach((f, i) => {
      const d = document.createElement('div'); d.className = 'fotoitem';
      d.innerHTML = `<img alt="Foto ${i + 1}"><input maxlength="40" placeholder="Legenda: ex. na praia com o papai" aria-label="Legenda da foto ${i + 1}"><button type="button" aria-label="Tirar foto">✕</button>`;
      d.querySelector('img').src = f.dados;
      const inp = d.querySelector('input'); inp.value = f.legenda; inp.oninput = () => (f.legenda = inp.value);
      d.querySelector('button').onclick = () => { fotos.splice(i, 1); desenharFotos(); };
      $('#fotos').appendChild(d);
    });
    $('#addfoto').hidden = fotos.length >= 5;
  }
  $('#arquivo').addEventListener('change', async (e) => {
    for (const a of [...e.target.files].slice(0, 5 - fotos.length)) {
      try { fotos.push({ dados: await reduzir(a), legenda: '' }); } catch (x) { mostrarErro(x.message); }
    }
    e.target.value = ''; desenharFotos();
  });

  function validar(n) {
    const nome = $('#nome').value.trim();
    if (n === 1) {
      if (!/^[\p{L}][\p{L} '’.-]{0,39}$/u.test(nome)) return 'Escreva o primeiro nome da criança, só com letras.';
      const idade = Number($('#idade').value);
      if (!Number.isInteger(idade) || idade < 1 || idade > 14) return 'A idade vai de 1 a 14 anos.';
      if (!form.querySelector('[name=genero]:checked')) return 'Marque se é menino ou menina.';
    }
    if (n === 2) {
      if (!fotos.length) return 'Escolha 1 foto da criança.';
    }
    return '';
  }
  $('#voltar').onclick = () => irPasso(passo - 1);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = validar(passo); if (m) return mostrarErro(m);
    if (passo < 2) return irPasso(passo + 1);
    const b = $('#seguir'); b.disabled = true; b.textContent = 'Enviando…';
    try {
      const r = await fetch(`${API}/api/pedidos?o=${encodeURIComponent(origem)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        crianca: { nome: $('#nome').value, idade: Number($('#idade').value), genero: form.querySelector('[name=genero]:checked').value },
        fotos: fotos.map((f) => ({ dados: f.dados, legenda: f.legenda })), variante }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || 'Não deu certo. Tente de novo.');
      evento('Lead');
      history.replaceState(null, '', `${location.pathname}?p=${j.id}&t=${encodeURIComponent(j.t)}#criar`);
      abrirPedido(j.id, j.t);
    } catch (x) { mostrarErro(x.message); } finally { b.disabled = false; b.textContent = 'Ver a prévia grátis'; }
  });

  // ---------- pedido ----------
  let pid, ptok, viuPrevia = false;
  const brl = (v) => Number(v).toFixed(2).replace('.', ',');
  function totalAtual() {
    if (!estado) return 0;
    const ex = [...document.querySelectorAll('[data-extra]:checked')].map((c) => c.value);
    return estado.precos.video + ex.reduce((s, e) => s + estado.precos[e], 0);
  }
  document.querySelectorAll('[data-extra]').forEach((c) => (c.onchange = () => ($('#total').textContent = brl(totalAtual()))));
  async function atualizar() {
    try {
      const r = await fetch(`${API}/api/pedidos/${pid}?t=${encodeURIComponent(ptok)}`); const j = await r.json();
      if (!r.ok) throw new Error(j.erro);
      estado = j; pintar();
    } catch (x) { $('#ptexto').textContent = x.message || 'Sem conexão. Tentando de novo…'; }
  }
  function pintar() {
    const e = estado;
    document.querySelectorAll('[data-preco]').forEach((s) => (s.textContent = brl(e.precos[s.dataset.preco])));
    $('#ptitulo').textContent = e.pago ? `O vídeo de ${e.nome}` : `A prévia de ${e.nome}`;
    if (!e.previa && !e.pago) {
      $('#ptexto').textContent = e.fila > 1 ? `Tem ${e.fila - 1} pedido(s) na frente. O Papai Noel já vai escrever o seu…` : 'O Papai Noel está escrevendo o nome no livro…';
      return;
    }
    $('#pespera').hidden = true;
    const v = $('#pvideo video'), url = e.pago && e.video ? API + e.video : API + e.previa;
    if (url && !v.src.endsWith(url)) { v.src = url; $('#pvideo').hidden = false; }
    if (!e.pago) {
      if (!viuPrevia) { viuPrevia = true; evento('ViewContent', { content_name: 'previa' }); }
      if (e.pix) {
        $('#oferta').hidden = true; $('#pix').hidden = false;
        $('#pvalor').textContent = brl(e.pix.valor); $('#pqr').src = e.pix.qr; $('#pemv').textContent = e.pix.emv;
      } else { $('#oferta').hidden = false; $('#total').textContent = brl(totalAtual()); }
      return;
    }
    // pago
    $('#oferta').hidden = true; $('#pix').hidden = true; $('#entrega').hidden = false;
    if (!sessionStorage.getItem(`comprou-${e.id}`)) { try { sessionStorage.setItem(`comprou-${e.id}`, '1'); } catch (x) {} evento('Purchase', { value: e.valor, currency: 'BRL' }); }
    if (e.video) {
      $('#eespera').hidden = true; $('#eprontos').hidden = false;
      $('#baixar').href = API + e.video; $('#baixar').setAttribute('download', `papai-noel-${e.nome}.mp4`);
      $('#zapshare').href = `https://wa.me/?text=${encodeURIComponent(`Olha o recado que o Papai Noel mandou pra ${e.nome}! ${location.origin}${location.pathname}?p=${e.id}&t=${ptok}`)}`;
      $('#extraslinks').innerHTML = Object.entries(e.extras).map(([k, u]) => (u
        ? `<a class="btn ouro" style="margin-top:10px" href="${API + u}" download>${k === 'ligacao' ? 'Baixar a Ligação do Papai Noel' : 'Baixar o Certificado'}</a>`
        : `<p class="mini">${k === 'ligacao' ? 'A ligação' : 'O certificado'} está sendo preparado…</p>`)).join('');
      if (Object.values(e.extras).every(Boolean)) return parar();
    }
  }
  function parar() { clearInterval(timer); timer = null; }
  function abrirPedido(id, t) {
    pid = id; ptok = t;
    form.hidden = true; $('#pedido').hidden = false;
    $('#criar').scrollIntoView({ behavior: 'smooth' });
    atualizar(); parar(); timer = setInterval(atualizar, 3000);
  }
  $('#pagar').onclick = async () => {
    if ($('#conquista').value.trim().length < 3) { $('#conquista').focus(); return alertar('Conte uma coisa que a criança conquistou este ano: o Papai Noel lê no vídeo.'); }
    const b = $('#pagar'); b.disabled = true;
    try {
      const r = await fetch(`${API}/api/pedidos/${pid}/pix?t=${encodeURIComponent(ptok)}`, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ extras: [...document.querySelectorAll('[data-extra]:checked')].map((c) => c.value),
          crianca: { conquista: $('#conquista').value, presente: $('#presente').value, recado: $('#recado').value, melhorar: $('#melhorar').value,
            cidade: $('#cidade').value, cenario: (document.querySelector('[name=cenario]:checked') || {}).value }, email: $('#email').value,
          comprador: { nome: $('#cnome').value, documento: $('#cpf').value, telefone: $('#zap').value } }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.erro);
      estado = j; evento('InitiateCheckout', { value: j.valor, currency: 'BRL' }); pintar();
    } catch (x) { alertar(x.message); } finally { b.disabled = false; }
  };
  function alertar(m) { const a = document.createElement('div'); a.className = 'aviso'; a.textContent = m; $('#oferta').appendChild(a); setTimeout(() => a.remove(), 6000); }
  $('#copiar').onclick = async () => {
    try { await navigator.clipboard.writeText($('#pemv').textContent); $('#copiar').textContent = 'Código copiado!'; }
    catch (x) { const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#pemv')); s.removeAllRanges(); s.addRange(r); $('#copiar').textContent = 'Selecionei o código: copie'; }
  };
  $('#cpf').addEventListener('input', (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); });

  // página fora do servidor: avisa a visita uma vez por sessão, pra contar o teste A/B/C por versão
  if (API && variante && !params.get('p')) { let ja = false; try { ja = sessionStorage.getItem('sn_visita'); sessionStorage.setItem('sn_visita', '1'); } catch (x) {} if (!ja) fetch(`${API}/api/visita?v=${variante}`, { method: 'POST' }).catch(() => {}); }
  if (params.get('p') && params.get('t')) abrirPedido(params.get('p'), params.get('t'));
  else irPasso(1);
})();

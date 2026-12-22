// Rascunho do LicitaCerta v2 (21/12/2026): o que a página, o relatório e o guia usam em comum. Nada aqui cobra nem cadastra.
// Licitações reais abertas no PNCP, lidas em 21/12/2026. No site de verdade isto vem da busca do dia.
// `passou` = [quantas, valor] do ramo no estado em 3 meses, o que o relatório do site mostrou entre 16 e 21/12; `brasil` = abertas agora no país.
const RAMOS = {
  eletrica: { onde: 'Em São Paulo', passou: [657, 20282937], brasil: [129, 218800727], fim: '2027-01-05T08:00:00-03:00', nome: 'Material elétrico', frase: 'pra quem vende material elétrico', un: 'conector', titulo: '2.000 conectores de emenda, fita isolante e outros itens elétricos', orgao: 'Universidade de São Paulo, Pirassununga/SP', total: 29188, ate: '5 de janeiro, 8h', me: false, item: 'Conector elétrico de emenda', qtd: 2000, unit: 1.36, n: '63025530000104/2026/4787',
    itens: [['Conector de emenda em nylon', 2000, 1.36], ['Conector perfurante isolado', 200, 40.15], ['Fita isolante, rolo de 20 m', 100, 40]],
    outras: [['Material elétrico pra Secretaria de Educação', 'Prefeitura de Pelotas/RS', 292058.19, '8 de janeiro']] },
  limpeza: { onde: 'Em Minas Gerais', passou: [147, 4943705], brasil: [46, 99816408], fim: '2027-01-06T08:00:00-03:00', nome: 'Limpeza', frase: 'pra quem vende produtos de limpeza', un: 'pacote', titulo: 'Produtos de limpeza pro ano todo', orgao: 'Câmara Municipal de Rio Casca/MG', total: 14266.81, ate: '6 de janeiro, 8h', me: false, item: 'Papel toalha, pacote com 2 rolos', qtd: 90, unit: 9.18, n: '03019715000184/2026/66',
    itens: [['Papel toalha, pacote com 2 rolos', 90, 9.18], ['Sabão em pó, caixa de 1 kg', 10, 13.86], ['Rodo com cabo, 40 cm', 5, 23.99]],
    outras: [['Carrinhos, mops e itens de limpeza profissional', 'Prefeitura de Camaçari/BA', 25791.26, '23 de janeiro']] },
  lanches: { onde: 'Em Rondônia', passou: [48, 31576584], brasil: [378, 471070020], fim: '2027-01-05T08:00:00-03:00', nome: 'Lanches e refeições', frase: 'pra quem vende lanches e alimentos', un: 'lanche', titulo: '1.500 lanches pra eventos', orgao: 'DNIT, Porto Velho/RO', total: 57000, ate: '5 de janeiro, 8h', me: true, item: 'Lanche tipo coffee break', qtd: 1500, unit: 38, n: '04892707000704/2027/2',
    itens: [['Lanche tipo coffee break', 1500, 38]],
    outras: [['Alimentos pro ano de 2027', 'Câmara Municipal de Rio Casca/MG', 49892.72, '5 de janeiro'], ['Frutas e verduras', 'Assistência Social de Goiandira/GO', 23274, '5 de janeiro'], ['Alimentos pra merenda escolar', 'Educação de Goiandira/GO', 7527.6, '8 de janeiro']] },
  placas: { onde: 'No Pará', passou: [7, 228483], brasil: [35, 44205006], fim: '2026-12-27T12:30:00-03:00', nome: 'Placas e gráfica', frase: 'pra quem faz placas e serviços gráficos', un: 'placa', titulo: '20 placas em ACM com impressão', orgao: 'Corpo de Bombeiros do Pará, Belém/PA', total: 10610.6, ate: '27 de dezembro, 12h30', me: true, item: 'Placa em ACM 120 x 90 cm com impressão UV', qtd: 20, unit: 530.53, n: '34847236000180/2026/38',
    itens: [['Placa em ACM 120 x 90 cm com impressão UV', 20, 530.53]],
    outras: [['Arte, impressão e instalação de adesivo vinílico', 'Marinha, Rio de Janeiro/RJ', 8962.67, '5 de janeiro']] },
  obra: { onde: 'Em São Paulo', passou: [58, 30565921], brasil: [222, 818965686], fim: '2027-01-05T09:00:00-03:00', nome: 'Obra e reforma', frase: 'pra quem faz obra e reforma', un: 'obra', titulo: 'Reforma da Praça XV de Novembro', orgao: 'Prefeitura de Vinhedo/SP', total: 46788.42, ate: '5 de janeiro, 9h', me: false, item: 'Reforma da praça, com material e mão de obra', qtd: 1, unit: 46788.42, n: '46446696000185/2026/448',
    itens: [['Reforma da praça, com material e mão de obra', 1, 46788.42]],
    outras: [['Rede de esgoto em prédio da Cultura', 'Prefeitura de Vinhedo/SP', 11996.03, '5 de janeiro'], ['Manutenção da cobertura do centro cultural', 'Prefeitura de Vinhedo/SP', 119334.78, '7 de janeiro'], ['Piso tátil no centro administrativo', 'Prefeitura de Caxias do Sul/RS', 10935.48, '5 de janeiro']] },
  informatica: { onde: 'No Paraná', passou: [311, 35127160], brasil: [229, 484252385], fim: '2027-01-08T07:30:00-03:00', nome: 'Informática', frase: 'pra quem vende informática', un: 'notebook', titulo: '4 notebooks com garantia de 3 anos', orgao: 'Prefeitura de Cruzeiro do Oeste/PR', total: 28088.32, ate: '8 de janeiro, 7h30', me: true, item: 'Notebook completo', qtd: 4, unit: 7022.08, n: '76381854000127/2026/149',
    itens: [['Notebook completo', 4, 7022.08]],
    outras: [['Equipamentos de informática', 'Câmara Municipal de Perdões/MG', 7509.5, '5 de janeiro']] },
};

// Pro = tudo o que o app faz hoje, empilhado. Os valores avulsos são os que já cobramos hoje: radar 49, Dr. Edy sem limite com 15
// propostas 37, 2º CNPJ 27. O que nunca teve preço entra sem número: valor inventado não vai pra página.
const PLANOS = {
  essencial: { nome: 'Essencial', pra: 'O radar. Pra ficar sabendo do que abriu.', mes: 49, ano: 397 },
  pro: { nome: 'Pro', pra: 'O radar e tudo pra disputar: do edital à proposta pronta.', mes: 97, ano: 797 },
};
const AVULSO = [['Radar do que você vende, todo dia útil', 49], ['Dr. Edy e 15 propostas prontas por mês', 37], ['Segunda empresa (CNPJ) na mesma conta', 27]];
const SEPARADO = AVULSO.reduce((s, x) => s + x[1], 0);
const RADAR = ['Licitações do que você vende <b>no WhatsApp, todo dia útil</b>', 'Valor, prazo e quem pode entrar em cada uma', 'Lembrete na véspera do prazo', 'Você ajusta estado, valor e o que quer receber', '<b>1 proposta pronta</b> pra experimentar'];
const EXTRAS_PRO = [
  ['Resumo do edital', 'o que pedem e quais documentos mandar, sem ler tudo'],
  ['Preço de referência', 'quanto o governo já pagou em item parecido'],
  ['Contas da prefeitura', 'veja se ela tem dinheiro em caixa antes de entrar'],
  ['Quem ganhou e por quanto', 'nas licitações que você recebeu'],
  ['Certidões em dia', 'aviso antes de cada uma vencer'],
  ['Guia da primeira proposta', 'uma tela por vez até enviar', 1],
  ['Próximas compras', 'quem costuma comprar o que você vende, e em que mês', 1],
  ['Cobrança de pagamento', 'conta os dias da nota e escreve o pedido pra prefeitura', 1],
];
const COMPARA = [['Licitações no WhatsApp todo dia útil', 1, 1], ['Lembrete na véspera do prazo', 1, 1], ['Propostas prontas', '1 pra experimentar', '15 por mês'], ['Empresas (CNPJ)', '1', '2'], ['Dr. Edy responde sobre o edital', 0, 1], ['Resumo do edital e documentos', 0, 1], ['Preço de referência', 0, 1], ['Contas da prefeitura', 0, 1], ['Quem ganhou e por quanto', 0, 1], ['Aviso de certidão vencendo', 0, 1], ['Guia da primeira proposta', 'na proposta de teste', 1], ['Próximas compras', 0, 1], ['Cobrança de pagamento', 0, 1]];

const $ = (s, r = document) => r.querySelector(s);
const reais = (v, c = v % 1 ? 2 : 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c, maximumFractionDigits: 2 });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (s) => Number(String(s).replace(/\./g, '').replace(',', '.')) || 0;
const pede = new URLSearchParams(location.search).get('r');
const st = { ramo: RAMOS[pede] ? pede : 'lanches', plano: 'pro', periodo: 'ano', wa: '', email: '', meio: 'pix', custo: 0, preco: 0 };

const ficha = (k, bate) => { const r = RAMOS[k]; return `<article class="ficha"><span class="carimbo${bate ? ' bate' : ''}">Aberta até ${r.ate}</span>
  <p class="orgao">${r.orgao}</p><h3>${r.titulo}</h3>
  <dl><div><dt>Valor estimado</dt><dd>${reais(r.total, 2)}</dd></div><div><dt>Quem pode entrar</dt><dd>${r.me ? 'Só micro e pequena empresa' : 'Qualquer empresa'}</dd></div></dl>
  <p class="fonte">Licitação de verdade. <a href="https://pncp.gov.br/app/editais/${r.n}" target="_blank" rel="noopener">Conferir no portal do governo</a></p></article>`; };
const ramos = () => Object.entries(RAMOS).map(([k, r]) => `<button type="button" aria-pressed="${k === st.ramo}" data-ramo="${k}">${r.nome}</button>`).join('');

// ---------------- a oferta: chave ano/mês e os dois planos
const vezes = () => (st.periodo === 'ano' ? 12 : 1);
const quando = () => (st.periodo === 'ano' ? 'por ano' : 'por mês');
// 12x com o mesmo juro do anual de hoje: R$ 397 viram 12 x R$ 36,60
const em12 = (v) => reais(v * (439.17 / 397) / 12, 2);
const precoDe = (id) => { const p = PLANOS[id], ano = st.periodo === 'ano'; return `<p class="preco-plano"><b>${reais(ano ? p.ano : p.mes)}</b> ${quando()}</p><p class="leve pequeno">${ano ? `ou 12x de ${em12(p.ano)} no cartão. À vista, economiza ${reais(p.mes * 12 - p.ano)} no ano.` : 'Cancela quando quiser, por mensagem.'}</p>`; };
// `curta`: a página inicial mostra só o nome de cada coisa; a explicação fica no relatório, onde a pessoa escolhe
const oferta = (curta) => { const sep = SEPARADO * vezes(), pro = PLANOS.pro[st.periodo]; return `<div class="abas" role="group" aria-label="Forma de pagar"><button type="button" aria-pressed="${st.periodo === 'ano'}" data-periodo="ano">Ano inteiro</button><button type="button" aria-pressed="${st.periodo === 'mes'}" data-periodo="mes">Mês a mês</button></div>
  <div class="lado">${[['essencial', 'Te avisa'], ['pro', 'Avisa e faz a proposta']].map(([id, faz]) => `<button type="button" class="${id}" data-ver="${id}"><b>${PLANOS[id].nome}</b><span>${reais(PLANOS[id][st.periodo])}</span><small>${faz}</small></button>`).join('')}</div>
  <div class="par">
  <div class="plano" data-plano="essencial"><h3>${PLANOS.essencial.nome}</h3><p class="leve">${PLANOS.essencial.pra}</p>${precoDe('essencial')}
    <ul class="lista">${(curta ? RADAR.slice(0, 3) : RADAR).map((i) => `<li>${i}</li>`).join('')}</ul>
    <button type="button" class="btn contorno" data-compra="essencial">Quero o Essencial</button></div>
  <div class="plano pro" data-plano="pro"><h3>${PLANOS.pro.nome}</h3><p class="leve">${PLANOS.pro.pra}</p>
    <dl class="pilha">${AVULSO.map(([t, v]) => `<div><dt>${t}</dt><dd>${reais(v * vezes())}</dd></div>`).join('')}<div class="soma"><dt>Comprando separado</dt><dd><s>${reais(sep)}</s></dd></div></dl>
    ${precoDe('pro')}<p class="menos">${reais(sep - pro)} a menos ${quando()}</p>
    <button type="button" class="btn" data-compra="pro">Quero o Pro</button>
    <p class="junto">E vem junto, sem pagar mais:</p>
    <ul class="lista">${EXTRAS_PRO.map(([a, b, n]) => `<li><b>${a}</b>${n ? ' <span class="novo">novo</span>' : ''}${curta ? '' : `<br>${b}`}</li>`).join('')}</ul></div>
  </div>
  ${curta ? '' : `<details class="compara"><summary>Comparar os dois, linha por linha</summary><table><thead><tr><th scope="col">O que vem</th><th scope="col">Essencial</th><th scope="col">Pro</th></tr></thead><tbody>${COMPARA.map(([t, a, b]) => `<tr><th scope="row">${t}</th>${[a, b].map((x) => `<td>${x === 1 ? '<span class="sim">Sim</span>' : x === 0 ? '<span class="nao">Não</span>' : x}</td>`).join('')}</tr>`).join('')}</tbody></table></details>
  <p class="nota">Preços avulsos são os que cobramos hoje dentro do app. Os dois planos têm 7 dias de garantia e nenhum tem fidelidade.</p>`}`; };
function pintaOferta() { for (const el of document.querySelectorAll('[data-oferta]')) { const aberto = $('.compara', el)?.open; el.innerHTML = oferta(el.dataset.oferta === 'curta'); const c = $('.compara', el); if (c) c.open = !!aberto; } }

// ---------------- a folha: contato primeiro, pagamento depois
const valor = () => PLANOS[st.plano][st.periodo];
// QR de mentira: desenho fixo, não é código de pagamento.
const qr = () => { let q = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const c = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7; const m = (a, b) => Math.max(Math.abs(x - a - 3), Math.abs(y - b - 3)) !== 2; const on = c(0, 0) ? m(0, 0) : c(14, 0) ? m(14, 0) : c(0, 14) ? m(0, 14) : (x * 7 + y * 13 + x * y) % 5 < 2; if (on) q += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; } return `<svg viewBox="0 0 21 21" fill="#0E1B2E" role="img" aria-label="Ilustração de um QR code">${q}</svg>`; };
const resumo = () => `<div class="resumo"><span><b>${PLANOS[st.plano].nome}</b><br>${reais(valor())} ${quando()}</span><button type="button" class="link" data-fecha>Trocar</button></div>`;
const FOLHA = {
  contato: () => `<h2 tabindex="-1">Onde você quer receber?</h2>${resumo()}<form id="f-contato" novalidate>
    <label class="campo" for="wa">WhatsApp <span>com DDD</span></label><input class="entrada" id="wa" inputmode="tel" autocomplete="tel" placeholder="(11) 99999-9999" aria-describedby="wa-erro" value="${esc(st.wa)}"><p class="erro" id="wa-erro" role="alert"></p>
    <label class="campo" for="email">E-mail <span>pro comprovante e o acesso</span></label><input class="entrada" id="email" type="email" autocomplete="email" placeholder="voce@empresa.com.br" value="${esc(st.email)}">
    <button class="btn espaco">Continuar pro pagamento</button></form><p class="nota">Você escolhe Pix ou cartão na próxima tela.</p>`,
  pagar: () => { const p = 1.1062 * valor(); return `<h2 tabindex="-1">Como você quer pagar?</h2>${resumo()}
    <div class="abas" role="group" aria-label="Meio de pagamento"><button type="button" aria-pressed="${st.meio === 'pix'}" data-meio="pix">Pix</button><button type="button" aria-pressed="${st.meio === 'cartao'}" data-meio="cartao">Cartão</button></div>
    ${st.meio === 'pix' ? `<div class="pix">${qr()}<p class="total">${reais(valor())}</p><button type="button" class="btn" data-copia>Copiar o código Pix</button><p class="pequeno leve">Assim que cair, o seu acesso abre nesta tela.</p></div>`
    : `<div class="pix cartao"><p class="total">${st.periodo === 'ano' ? `12x de ${em12(valor())}` : reais(valor())}</p><p class="pequeno leve">${st.periodo === 'ano' ? `ou ${reais(valor())} à vista` : 'Renova sozinho todo mês até você cancelar.'}</p>
      <div class="falso">Número do cartão</div><div class="falso">Nome no cartão</div><div class="dois"><div class="falso">Validade</div><div class="falso">CVV</div></div><p class="pequeno leve">Campos desenhados: no rascunho não dá pra digitar cartão.</p></div>`}
    <a class="btn contorno espaco" data-comecar href="#">Simular pagamento feito</a><p class="nota">7 dias de garantia. Não serviu, manda mensagem e o dinheiro volta.</p>`; },
};
let passoFolha = 'contato';
function folha(passo = passoFolha) {
  passoFolha = passo; let d = $('#folha');
  if (!d) { d = document.createElement('dialog'); d.id = 'folha'; d.setAttribute('aria-label', 'Assinar'); document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  d.innerHTML = `<div class="folha-dentro"><button type="button" class="fechar" data-fecha aria-label="Fechar"></button>${FOLHA[passo]()}</div>`;
  const base = document.documentElement.dataset.base || ''; const c = $('[data-comecar]', d); if (c) c.href = `${base}comecar/?r=${st.ramo}`;
  if (!d.open) d.showModal(); d.scrollTop = 0; $('h2', d).focus({ preventScroll: true });
}

addEventListener('click', (e) => {
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.periodo) { st.periodo = d.periodo; const dono = b.closest('[data-oferta]'); pintaOferta(); $(`[data-periodo=${d.periodo}]`, dono)?.focus(); }
  if (d.ver) $(`[data-plano=${d.ver}]`, b.closest('[data-oferta]')).scrollIntoView();
  if (d.compra) { st.plano = d.compra; folha('contato'); }
  if (d.meio) { st.meio = d.meio; folha('pagar'); $(`#folha [data-meio=${d.meio}]`).focus(); }
  if ('fecha' in d) $('#folha').close();
  if ('copia' in d) b.textContent = 'Código copiado (exemplo)';
});
addEventListener('input', (e) => { const t = e.target;
  if (t.id === 'wa') { const n = t.value.replace(/\D/g, '').slice(0, 11); st.wa = t.value = n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}${n.length > 7 ? '-' + n.slice(7) : ''}` : n; }
  if (t.id === 'email') st.email = t.value;
  if (t.id === 'custo' || t.id === 'preco') { st[t.id] = num(t.value); contaSobra(); } });
addEventListener('submit', (e) => { if (e.target.id !== 'f-contato') return; e.preventDefault();
  if (st.wa.replace(/\D/g, '').length < 11) return void ($('#wa-erro').textContent = 'Digite o DDD e os 9 números do celular.');
  folha('pagar'); });

// ---------------- quanto sobra (relatório e guia)
const comVirgula = (v) => v.toFixed(2).replace('.', ',');
const simulador = () => { const r = RAMOS[st.ramo]; st.preco = +(r.unit * .92).toFixed(2); st.custo = +(r.unit * .65).toFixed(2); return `<div class="contas"><div><label class="campo" for="custo">Custa pra você</label><input class="entrada" id="custo" inputmode="decimal" value="${comVirgula(st.custo)}"></div><div><label class="campo" for="preco">Seu preço</label><input class="entrada" id="preco" inputmode="decimal" value="${comVirgula(st.preco)}"></div></div><div class="sobra" id="sobra" aria-live="polite"></div>`; };
function contaSobra() { const r = RAMOS[st.ramo], s = (st.preco - st.custo) * r.qtd, el = $('#sobra'); if (!el) return; const acima = st.preco > r.unit;
  el.className = 'sobra' + (s <= 0 || acima ? ' ruim' : '');
  el.innerHTML = acima ? `<b>Acima do estimado</b>O governo calculou ${reais(r.unit, 2)} por ${r.un}. Acima disso a proposta costuma ser recusada.` : s <= 0 ? `<b>${reais(s, 2)}</b>Com esse preço você perde dinheiro.` : `<b>${reais(s, 2)}</b>é o que sobra se você vender ${r.qtd.toLocaleString('pt-BR')} ${r.qtd > 1 ? 'unidades' : 'unidade'}, antes de frete e imposto.`; }

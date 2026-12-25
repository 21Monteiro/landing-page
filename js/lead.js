/* ============================================================================
   APNS SITES — PRÉ-QUALIFICAÇÃO DE LEAD
   ----------------------------------------------------------------------------
   Todo clique em um botão de WhatsApp abre este formulário, que tem a cara
   de uma conversa de WhatsApp. Ao enviar a última resposta:
     1. os dados vão para a planilha (Apps Script), via sendBeacon
     2. o visitante é levado ao WhatsApp com a mensagem já qualificada

   Princípio que guia o arquivo: NUNCA perder o lead. Se a planilha estiver
   fora do ar, sem internet ou mal configurada, o visitante chega ao WhatsApp
   do mesmo jeito — e a mensagem leva os dados junto, então a qualificação
   não se perde nem assim.
   ========================================================================== */

(function () {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const CHAVE_MEMORIA = "apns_lead";

  let caixa = null;      // a janela da conversa
  let contexto = {};     // de qual botão veio o clique
  let enviando = false;

  /* ---- HELPERS ----------------------------------------------------------- */

  const cfg = () => (window.DADOS && DADOS.formulario) || {};

  /* Só os dígitos, do jeito que a validação e a planilha querem */
  const digitos = (s) => String(s).replace(/\D/g, "");

  /* (11) 91234-5678 — formata enquanto a pessoa digita */
  function mascararTelefone(v) {
    const d = digitos(v).slice(0, 11);
    if (d.length <= 2)  return d.length ? `(${d}` : "";
    if (d.length <= 6)  return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  /* Celular brasileiro: 11 dígitos, DDD válido e 9 na frente do número */
  function telefoneValido(v) {
    const d = digitos(v);
    if (d.length !== 11) return false;
    if (Number(d.slice(0, 2)) < 11) return false;
    return d[2] === "9";
  }

  /* Nome legível da página para a planilha.
     Com URLs limpas o pathname vira "/" ou "/bio/", então tirar o
     último pedaço da barra devolveria vazio. */
  function nomeDaPagina() {
    const p = location.pathname.replace(/index\.html$/, "").replace(/^\/|\/$/g, "");
    // Os dois sites gravam na mesma planilha: o domínio diz de qual veio
    const site = location.hostname.replace(/^www\./, "") || "local";
    return `${site} · ${p || "home"}`;
  }

  /* Parâmetros de campanha, para saber de qual anúncio veio o lead */
  function pegarUTMs() {
    const p = new URLSearchParams(location.search);
    const out = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
      .forEach((k) => { if (p.get(k)) out[k] = p.get(k).slice(0, 150); });
    return out;
  }

  /* ---- MEMÓRIA DE QUEM JÁ PREENCHEU -------------------------------------- */

  function leadSalvo() {
    const dias = Number(cfg().lembrarPorDias || 0);
    if (!dias) return null;
    try {
      const bruto = localStorage.getItem(CHAVE_MEMORIA);
      if (!bruto) return null;
      const d = JSON.parse(bruto);
      const idade = (Date.now() - (d.quando || 0)) / 86400000;
      if (idade <= dias) return d;
      localStorage.removeItem(CHAVE_MEMORIA);   // venceu: não deixa dado pessoal para trás
      return null;
    } catch { return null; }   // modo privado, storage bloqueado, JSON corrompido
  }

  /* Guarda só o que a mensagem do WhatsApp usa. Telefone e dados do navegador
     ficam de fora: em um computador compartilhado, outra pessoa os veria. */
  function salvarLead({ nome, servico, investimento, prazo, detalhe }) {
    try {
      localStorage.setItem(CHAVE_MEMORIA, JSON.stringify({
        nome, servico, investimento, prazo, detalhe, quando: Date.now()
      }));
    } catch { /* sem storage: só não lembra na próxima, nada quebra */ }
  }

  /* ---- MONTAGEM DA MENSAGEM DO WHATSAPP ---------------------------------- *
     A mensagem carrega a qualificação. Assim, mesmo que a planilha falhe,
     os dados chegam até você pelo próprio WhatsApp.
     ---------------------------------------------------------------------- */
  function montarMensagem(d) {
    const linhas = [
      d.mensagemBase || "Olá! Vim pelo seu site.",
      "",
      `*Nome:* ${d.nome}`,
      `*Projeto:* ${d.servico}`,
      `*Investimento:* ${d.investimento}`,
      `*Início:* ${d.prazo}`
    ];
    if (d.detalhe) linhas.push("", `*Sobre o projeto:* ${d.detalhe}`);
    return linhas.join("\n");
  }

  function linkWhatsApp(d) {
    const numero = (window.DADOS && DADOS.contato.whatsapp) || "";
    return `https://wa.me/${numero}?text=${encodeURIComponent(montarMensagem(d))}`;
  }

  /* ---- ENVIO PARA A PLANILHA --------------------------------------------- *
     sendBeacon é feito exatamente para isto: entrega a requisição mesmo que
     a página seja abandonada no instante seguinte. Sem ele, o redirecionamento
     para o WhatsApp cancelaria o envio no meio.
     ---------------------------------------------------------------------- */
  function enviarParaPlanilha(dados) {
    const url = (cfg().endpoint || "").trim();
    if (!url) {
      console.warn("[21M] Endpoint da planilha não configurado em dados.js — " +
                   "o lead segue para o WhatsApp, mas não será gravado.");
      return false;
    }

    const corpo = JSON.stringify(dados);

    // text/plain evita o preflight CORS, que o Apps Script não responde bem
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([corpo], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(url, blob)) return true;
      }
    } catch { /* cai no fetch abaixo */ }

    try {
      fetch(url, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,                       // sobrevive à navegação
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: corpo
      }).catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  /* ---- CONSTRUÇÃO DO FORMULÁRIO ------------------------------------------ */

  function servicosDisponiveis() {
    const lista = (window.DADOS && DADOS.servicos) ? DADOS.servicos.map((s) => s.titulo) : [];
    return lista.length ? lista.concat("Outro") : ["Landing Page", "Site Institucional", "E-commerce", "Página Bio", "Outro"];
  }

  /* Nem toda faixa de investimento vale para todo serviço: R$ 900 é piso de
     landing page, e não existe site institucional, e-commerce ou página Bio
     por esse valor. A regra mora em dados.js (investimentoRestrito), para
     mudar sem mexer aqui. Faixa sem restrição aparece sempre. */
  function faixasPara(servico) {
    const c = cfg();
    const restritas = c.investimentoRestrito || {};
    return (c.investimento || []).filter((faixa) => {
      const permitidos = restritas[faixa];
      return !permitidos || permitidos.includes(servico);
    });
  }

  /* ---- A CONVERSA --------------------------------------------------------- *
     O formulário parece uma conversa de WhatsApp: a pergunta chega em um
     balão, a pessoa responde embaixo e a próxima aparece. São os mesmos
     dados de antes, na mesma ordem, e vão para a mesma planilha.

     A linha abaixo do nome mostra em qual pergunta a pessoa está, no lugar
     do "online" do WhatsApp: quem pergunta aqui é o site, não o Vitor ao vivo.
     -------------------------------------------------------------------------- */

  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const comMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let respostas = {};     // o que a pessoa já respondeu
  let fila = [];          // perguntas desta conversa, em ordem
  let atual = 0;          // posição na fila
  let ocupado = false;    // o site está "digitando"
  let rodada = 0;         // muda quando a conversa recomeça ou volta atrás
  let terminou = false;

  const PERGUNTAS = {
    nome: {
      texto: () => "Como posso te chamar?",
      campo: { type: "text", name: "nome", autocomplete: "name", inputmode: "text", maxlength: 80, placeholder: "Seu nome" },
      erro: (v) => (v.length < 2 ? "Me diz seu nome, por favor." : "")
    },
    telefone: {
      texto: () => `Prazer, ${primeiroNome()}! Qual é o seu WhatsApp?`,
      campo: { type: "tel", name: "telefone", autocomplete: "tel-national", inputmode: "tel", maxlength: 20, placeholder: "(11) 91234-5678" },
      erro: (v) => (telefoneValido(v) ? "" : "Confira o número: DDD + 9 dígitos.")
    },
    servico: {
      texto: () => "O que você precisa?",
      opcoes: () => servicosDisponiveis()
    },
    investimento: {
      texto: () => "Quanto você pretende investir?",
      opcoes: () => faixasPara(respostas.servico)
    },
    prazo: {
      texto: () => "E quando quer começar?",
      opcoes: () => cfg().prazo || []
    },
    detalhe: {
      texto: () => "Última: quer me contar mais alguma coisa? Quando você enviar, a conversa abre no seu WhatsApp.",
      longo: true,
      campo: { name: "detalhe", placeholder: "Ex.: já tenho logo e domínio" },
      pular: "não, pode abrir o whatsapp"
    }
  };

  const primeiroNome = () => (respostas.nome || "").split(/\s+/)[0];
  const chave = () => fila[atual];
  const hora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const espera = (ms) => new Promise((ok) => setTimeout(ok, semMovimento ? 0 : ms));

  const TIQUES = '<svg viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="enviada"><path d="M1 6.5 4.5 10 12 1.5M8 9l1 1L18 1.5"/></svg>';

  function construir() {
    if (caixa) return caixa;

    caixa = document.createElement("div");
    caixa.className = "lead";
    caixa.setAttribute("role", "dialog");
    caixa.setAttribute("aria-modal", "true");
    caixa.setAttribute("aria-labelledby", "lead-titulo");
    caixa.hidden = true;

    caixa.innerHTML = `
      <div class="lead-fundo" data-fechar></div>
      <div class="lead-painel zap">
        <div class="zap-topo">
          <button class="lead-seta" type="button" data-fechar aria-label="Fechar a conversa">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          </button>
          <span class="zap-foto"><img src="/assets/img/vitor-monteiro.webp?v=2026-12-25" alt="" width="44" height="44"></span>
          <p><b id="lead-titulo">Vitor, da APNS Sites</b><small class="lead-status"></small></p>
          <button class="lead-x" type="button" data-fechar aria-label="Fechar a conversa">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="lead-conversa" role="log" aria-live="polite" aria-label="Conversa"></div>

        <form class="lead-form" novalidate>
          <p class="lead-erro" id="lead-erro" role="alert"></p>
          <div class="lead-escrever">
            <input id="lead-texto" class="lead-campo" type="text" aria-describedby="lead-erro">
            <textarea id="lead-longo" class="lead-campo" rows="1" maxlength="1000" aria-describedby="lead-erro" hidden></textarea>
            <button class="lead-enviar" type="submit" aria-label="Enviar">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21.6 12 3.4 3.6 3.4 10.2 16 12 3.4 13.8z"/></svg>
            </button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(caixa);
    ligarEventos();
    return caixa;
  }

  /* ---- BALÕES ------------------------------------------------------------- */

  const conversa = () => $(".lead-conversa", caixa);

  function descer() {
    const c = conversa();
    c.scrollTo({ top: c.scrollHeight, behavior: semMovimento ? "auto" : "smooth" });
  }

  function adicionar(el) {
    conversa().appendChild(el);
    descer();
    return el;
  }

  function balaoDoSite(texto) {
    const p = document.createElement("p");
    p.className = "balao com-ponta";
    p.textContent = texto;
    p.insertAdjacentHTML("beforeend", `<small class="zap-hora">${hora()}</small>`);
    return adicionar(p);
  }

  function balaoDaPessoa(texto, qual) {
    const p = document.createElement("p");
    p.className = "balao balao-meu com-ponta";
    p.dataset.resposta = qual;
    p.textContent = texto;
    p.insertAdjacentHTML("beforeend", `<small class="zap-hora">${hora()} ${TIQUES}</small>`);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lead-corrigir";
    b.textContent = "corrigir";
    b.setAttribute("aria-label", `Corrigir a resposta: ${texto}`);
    p.querySelector(".zap-hora").prepend(b);
    return adicionar(p);
  }

  function mostrarStatus(digitando) {
    $(".lead-status", caixa).textContent = digitando
      ? "digitando..."
      : terminou ? "continua no WhatsApp" : `pergunta ${atual + 1} de ${fila.length}`;
  }

  /* Três pontinhos e, em seguida, a mensagem. Devolve false se a conversa
     mudou de rumo enquanto "digitava" (recomeçou ou voltou para corrigir). */
  async function dizer(texto, ms) {
    const minha = rodada;
    mostrarStatus(true);
    const pontos = document.createElement("p");
    pontos.className = "balao com-ponta lead-digitando";
    pontos.setAttribute("aria-hidden", "true");
    pontos.innerHTML = "<i></i><i></i><i></i>";
    adicionar(pontos);
    await espera(ms);
    pontos.remove();
    if (minha !== rodada) return false;
    balaoDoSite(texto);
    return true;
  }

  /* ---- PERGUNTAS ---------------------------------------------------------- */

  function mostrarErro(msg) {
    $(".lead-erro", caixa).textContent = msg;
    campoAtual().setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) descer();   // o aviso sobe a barra e cobriria a última mensagem
  }

  function campoAtual() {
    return $(PERGUNTAS[chave()]?.longo ? "#lead-longo" : "#lead-texto", caixa);
  }

  /* Deixa a barra de escrever pronta para a pergunta. Roda ainda dentro do
     toque em "enviar": assim o teclado do celular troca de letras para
     números sem fechar. */
  function prepararCampo(valor) {
    const q = PERGUNTAS[chave()];
    const curto = $("#lead-texto", caixa);
    const longo = $("#lead-longo", caixa);
    const campo = campoAtual();
    const escolher = !q.campo;

    curto.hidden = Boolean(q.longo);
    longo.hidden = !q.longo;
    curto.disabled = longo.disabled = escolher;
    $(".lead-enviar", caixa).disabled = escolher;
    mostrarErro("");

    campo.value = valor || "";
    campo.setAttribute("aria-label", q.texto());
    if (escolher) {
      campo.placeholder = "Toque em uma opção acima";
      return;
    }
    Object.entries(q.campo).forEach(([k, v]) => campo.setAttribute(k, v));
    ajustarAltura();
  }

  function focarCampo() {
    if (PERGUNTAS[chave()]?.campo) campoAtual().focus({ preventScroll: true });
  }

  function mostrarOpcoes(lista, qual) {
    if (!lista.length) return;
    const grupo = document.createElement("div");
    grupo.className = "lead-opcoes";
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", PERGUNTAS[qual].texto());
    lista.forEach((o) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lead-opcao";
      b.textContent = o;
      grupo.appendChild(b);
    });
    adicionar(grupo);
  }

  async function perguntar() {
    const minha = rodada;
    const qual = chave();
    const q = PERGUNTAS[qual];
    ocupado = true;
    if (!(await dizer(q.texto(), 700)) || minha !== rodada) return;
    ocupado = false;
    mostrarStatus(false);
    if (q.opcoes) mostrarOpcoes(q.opcoes(), qual);
    if (q.pular) mostrarOpcoes([q.pular], qual);
    if (comMouse) {
      if (q.campo) focarCampo();
      else $(".lead-opcao", caixa)?.focus({ preventScroll: true });
    }
  }

  function responder(valor, mostrado) {
    if (ocupado || terminou) return;
    const qual = chave();
    $$(".lead-opcoes", caixa).forEach((g) => g.remove());
    respostas[qual] = valor;
    if (mostrado) balaoDaPessoa(mostrado, qual);

    if (atual === fila.length - 1) { enviar(); return; }
    atual += 1;
    const tecladoAberto = document.activeElement?.classList.contains("lead-campo");
    prepararCampo("");
    if (tecladoAberto) {
      document.activeElement?.blur();
      focarCampo();
    }
    perguntar();
  }

  /* Volta a uma resposta: o que veio depois dela sai da conversa */
  function corrigir(balao) {
    if (enviando || terminou) return;
    rodada += 1;
    ocupado = false;
    atual = fila.indexOf(balao.dataset.resposta);
    const antes = respostas[chave()] || "";
    while (balao.nextSibling) balao.nextSibling.remove();
    balao.remove();
    const q = PERGUNTAS[chave()];
    prepararCampo(q.campo ? antes : "");
    mostrarStatus(false);
    if (q.opcoes) mostrarOpcoes(q.opcoes(), chave());
    if (q.campo) focarCampo();
    else $(".lead-opcao", caixa)?.focus({ preventScroll: true });
  }

  /* O campo longo cresce com o texto, até um limite */
  function ajustarAltura() {
    const t = $("#lead-longo", caixa);
    if (t.hidden) return;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 128) + "px";
  }

  /* ---- EVENTOS ------------------------------------------------------------ */

  function ligarEventos() {
    const form  = $(".lead-form", caixa);
    const curto = $("#lead-texto", caixa);
    const longo = $("#lead-longo", caixa);

    curto.addEventListener("input", () => {
      mostrarErro("");
      if (chave() !== "telefone") return;
      const noFim = curto.selectionStart === curto.value.length;
      curto.value = mascararTelefone(curto.value);
      if (noFim) curto.setSelectionRange(curto.value.length, curto.value.length);
    });
    longo.addEventListener("input", ajustarAltura);

    // Como no WhatsApp do computador: Enter envia, Shift + Enter quebra a linha
    longo.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && comMouse) {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = PERGUNTAS[chave()];
      if (ocupado || terminou || !q?.campo) return;
      const valor = campoAtual().value.trim();
      const erro = q.erro ? q.erro(valor) : "";
      if (erro) {
        mostrarErro(erro);
        campoAtual().focus({ preventScroll: true });
        return;
      }
      if (!valor) { responder("", q.pular); return; }
      responder(valor, valor);
    });

    // Tocar no botão de enviar não pode fechar o teclado do celular
    $(".lead-enviar", caixa).addEventListener("pointerdown", (e) => e.preventDefault());

    caixa.addEventListener("click", (e) => {
      if (e.target.closest("[data-fechar]")) { fechar(); return; }

      const opcao = e.target.closest(".lead-opcao");
      if (opcao) {
        const texto = opcao.textContent;
        responder(PERGUNTAS[chave()].pular === texto ? "" : texto, texto);
        return;
      }

      const volta = e.target.closest(".lead-corrigir");
      if (volta) corrigir(volta.closest(".balao"));
    });

    document.addEventListener("keydown", (e) => {
      if (caixa.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); fechar(); }
      if (e.key === "Tab") prenderFoco(e);
    });

    // Com o teclado aberto, a conversa ocupa só a parte visível da tela
    const vv = window.visualViewport;
    if (vv) {
      const encaixar = () => {
        if (caixa.hidden || vv.scale > 1.01) return;
        caixa.style.setProperty("--lead-altura", `${vv.height}px`);
        caixa.style.setProperty("--lead-topo", `${vv.offsetTop}px`);
        descer();
      };
      vv.addEventListener("resize", encaixar);
      vv.addEventListener("scroll", encaixar);
    }
  }

  function prenderFoco(e) {
    const focaveis = $$("button, input, textarea, a[href]", caixa)
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault(); ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault(); primeiro.focus();
    }
  }

  /* ---- ABRIR / FECHAR ----------------------------------------------------- */

  let focoAnterior = null;

  async function comecar() {
    rodada += 1;
    const minha = rodada;
    const antes = respostas;
    respostas = {};
    atual = 0;
    terminou = false;
    $(".lead-form", caixa).hidden = false;
    ocupado = true;

    // Quem clicou em um formato já disse o que quer: essa pergunta sai
    const pedido = servicosDisponiveis().includes(contexto.servico) ? contexto.servico : "";
    fila = ["nome", "telefone", "servico", "investimento", "prazo", "detalhe"]
      .filter((p) => !(pedido && p === "servico"));
    if (pedido) respostas.servico = pedido;

    conversa().innerHTML = `
      <p class="zap-dia">Hoje</p>
      <p class="lead-aviso">Seus dados são usados só para este contato. Veja a
        <a href="/politica-de-privacidade/" target="_blank" rel="noopener">Política de Privacidade</a>.</p>
    `;
    prepararCampo(antes.nome);
    const total = pedido ? "cinco" : "seis";
    const ok = await dizer(pedido
      ? `Oi! Aqui é o Vitor, da APNS Sites. Você escolheu ${pedido}, então são só ${total} perguntas rápidas antes do WhatsApp.`
      : `Oi! Aqui é o Vitor, da APNS Sites. São ${total} perguntas rápidas antes do WhatsApp.`, 600);
    if (ok && minha === rodada) perguntar();
  }

  function abrir(ctx) {
    const novo = ctx || {};
    construir();

    // Fechou no meio e voltou: a conversa continua de onde parou, a não ser
    // que o novo botão peça outro serviço.
    const emAndamento = fila.length && !terminou && Object.keys(respostas).length > 0;
    const mesmoPedido = !novo.servico || novo.servico === respostas.servico;
    contexto = novo;

    focoAnterior = document.activeElement;
    caixa.hidden = false;
    caixa.style.removeProperty("--lead-altura");
    caixa.style.removeProperty("--lead-topo");
    requestAnimationFrame(() => caixa.classList.add("aberto"));
    document.body.classList.add("travado");

    if (emAndamento && mesmoPedido) descer();
    else comecar();

    // No celular o teclado só sobe quando a pessoa toca no campo
    if (comMouse) setTimeout(focarCampo, 120);
    else $(".lead-seta", caixa).focus({ preventScroll: true });
  }

  function fechar() {
    if (!caixa) return;
    caixa.classList.remove("aberto");
    document.body.classList.remove("travado");
    setTimeout(() => { if (!caixa.classList.contains("aberto")) caixa.hidden = true; }, 260);
    focoAnterior?.focus({ preventScroll: true });
  }

  /* ---- ENVIO -------------------------------------------------------------- */

  function enviar() {
    if (enviando) return;
    enviando = true;

    const fone = respostas.telefone;
    const dados = {
      nome: respostas.nome,
      telefone: mascararTelefone(fone),
      telefoneDigitos: digitos(fone),
      servico: respostas.servico,
      investimento: respostas.investimento,
      prazo: respostas.prazo,
      detalhe: respostas.detalhe || "",
      mensagemBase: contexto.mensagem || "",
      origem: contexto.origem || "",
      pagina: nomeDaPagina(),
      referencia: (document.referrer || "direto").slice(0, 300),
      enviadoEm: new Date().toISOString(),
      // Mesmo ID no Pixel (navegador) e na API de Conversões (Apps Script):
      // a Meta junta os dois e conta o lead uma vez só.
      eventId: "lead-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10),
      // A API de Conversões só é chamada se o visitante aceitou marketing
      consentimentoMarketing: !!(window.CONSENTIMENTO && window.CONSENTIMENTO.marketing),
      fbp: (document.cookie.match(/(?:^|; )_fbp=([^;]+)/) || [])[1] || "",
      fbc: (document.cookie.match(/(?:^|; )_fbc=([^;]+)/) || [])[1] || "",
      urlPagina: location.href.split("#")[0],
      navegador: navigator.userAgent,
      ...pegarUTMs()
    };

    salvarLead(dados);

    const url = linkWhatsApp(dados);

    /* A aba precisa ser aberta DENTRO do gesto do clique, senão o navegador
       bloqueia como pop-up. sendBeacon retorna na hora, sem await, então
       ainda estamos dentro do gesto aqui. */
    let janela = null;
    try {
      janela = window.open("", "_blank");
      if (janela) janela.opener = null;   // a aba nova não controla este site
    } catch { /* bloqueado */ }

    enviarParaPlanilha(dados);

    // Conversão para o Pixel/GTM (consentimento.js decide se pode registrar)
    window.dispatchEvent(new CustomEvent("lead:enviado", { detail: dados }));

    terminou = true;
    enviando = false;
    encerrar(url);

    if (janela && !janela.closed) {
      janela.location.href = url;
    } else {
      location.href = url;   // pop-up bloqueado: segue na mesma aba
    }
  }

  /* A conversa fica aberta com um botão, caso o WhatsApp não tenha aberto */
  function encerrar(url) {
    $$(".lead-corrigir", caixa).forEach((b) => b.remove());
    $(".lead-form", caixa).hidden = true;
    mostrarStatus(false);
    balaoDoSite(`Pronto, ${primeiroNome()}! Suas respostas já estão no WhatsApp. É só tocar em enviar por lá.`);
    const a = document.createElement("a");
    a.className = "lead-abrir";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.dataset.direto = "";
    a.textContent = "abrir o whatsapp de novo";
    adicionar(a);
    a.focus({ preventScroll: true });
  }

  /* ---- INTERCEPTAÇÃO DOS BOTÕES DE WHATSAPP ------------------------------- */

  /* Extrai a mensagem de um link wa.me já pronto (?text=...) */
  function mensagemDoLink(href) {
    try {
      return new URL(href, location.href).searchParams.get("text") || "";
    } catch { return ""; }
  }

  function iniciar() {
    if (!window.DADOS) return;

    /* Delegação no documento, por dois motivos:
       1. pega os botões que o main.js monta depois deste script rodar
       2. pega QUALQUER caminho até o WhatsApp — [data-zap], os banners da
          página bio e o CTA do lightbox — não só um tipo de botão */
    document.addEventListener("click", (e) => {
      const gatilho = e.target.closest('[data-zap], a[href*="wa.me"]');
      if (!gatilho || gatilho.hasAttribute("data-direto")) return;

      e.preventDefault();

      // Botões com data-zap trazem a mensagem no atributo;
      // links diretos trazem dentro do próprio href.
      const mensagem = gatilho.dataset.zap
        || mensagemDoLink(gatilho.getAttribute("href") || "");

      // Em banner, o texto vem do alt da imagem (o link não tem texto)
      const rotulo = (gatilho.textContent || "").replace(/\s+/g, " ").trim()
        || ($("img", gatilho)?.alt || "");

      const ctx = {
        mensagem,
        origem: rotulo.slice(0, 60),
        servico: gatilho.dataset.servico || ""
      };

      // Já preencheu há pouco? Não faz passar pelo formulário de novo.
      const salvo = leadSalvo();
      if (salvo) {
        const dados = { ...salvo, mensagemBase: ctx.mensagem, origem: ctx.origem };
        window.open(linkWhatsApp(dados), "_blank", "noopener");
        return;
      }

      abrir(ctx);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }

  // Exposto para os testes
  window.LEAD_21M = { mascararTelefone, telefoneValido, montarMensagem, linkWhatsApp };
})();

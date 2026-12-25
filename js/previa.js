/* ============================================================================
   APNS SITES — A PRÉVIA DA PÁGINA
   A pessoa escreve o que o cliente dela procura e vê um exemplo de página
   mudar na hora. Tudo acontece aqui: não abre outro site e não grava nada.
   O texto só segue adiante se ela pedir o orçamento.
   ========================================================================== */
(function () {
  "use strict";

  const secao = document.querySelector(".previa");
  if (!secao) return;

  const oque     = secao.querySelector("#previa-oque");
  const onde     = secao.querySelector("#previa-onde");
  const pagina   = secao.querySelector(".previa-pagina");
  const pedido   = secao.querySelector("#previa-pedido");
  const exemplos = secao.querySelector(".previa-exemplos");
  const ZAP_PADRAO = pedido.dataset.zap;
  let registrado = false;

  const registrar = () => {
    if (registrado) return;
    registrado = true;
    if (window.rastrear) window.rastrear("PreviaPagina", { acao: "usou" });
  };

  const inicial = (t) => t.charAt(0).toLocaleUpperCase("pt-BR") + t.slice(1);
  const nomeDeCidade = (t) => t.split(/\s+/).map((p) =>
    /^(de|da|do|das|dos|e)$/i.test(p) ? p.toLowerCase() : inicial(p)
  ).join(" ");

  const escrever = (nome, texto) => {
    pagina.querySelectorAll(`[data-previa="${nome}"]`).forEach((el) => { el.textContent = texto; });
  };

  function atualizar() {
    const s = oque.value.trim();
    const c = onde.value.trim();
    const servico = s || oque.placeholder;
    const cidade  = c ? nomeDeCidade(c) : onde.placeholder;

    // Os campos crescem com o texto, para a frase continuar parecendo uma frase
    [oque, onde].forEach((campo) => {
      campo.style.setProperty("--letras", Math.max((campo.value || campo.placeholder).length, 6));
    });

    escrever("busca", `${servico} em ${cidade}`.toLocaleLowerCase("pt-BR"));
    escrever("oque", inicial(servico));
    escrever("onde", cidade);
    pagina.setAttribute("aria-label", `Exemplo de página com o título ${inicial(servico)} em ${cidade}`);

    pedido.dataset.zap = s
      ? `Olá! Vi a prévia no site da APNS e quero uma página para quem procura "${s}${c ? " em " + cidade : ""}".`
      : ZAP_PADRAO;

    exemplos.querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.textContent.trim() === s));
    });
  }

  [oque, onde].forEach((campo) => {
    campo.addEventListener("input", () => { registrar(); atualizar(); });
  });

  exemplos.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    oque.value = b.textContent.trim();
    registrar();
    atualizar();
  });

  // Enter não envia nada: só fecha o teclado do celular e mostra o resultado
  secao.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    document.activeElement?.blur();
  });

  atualizar();
})();

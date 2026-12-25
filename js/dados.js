/* ============================================================================
   APNS SITES (apenasites.com.br) — ARQUIVO DE CONTEÚDO
   ----------------------------------------------------------------------------
   Aqui ficam os projetos, os contatos, o formulário e os depoimentos.
   Os textos das seções (abertura, formatos, dúvidas) ficam no index.html,
   para o Google e as IAs lerem sem depender de JavaScript.
   ========================================================================== */

const DADOS = {

  /* ---- FORMULÁRIO DE PRÉ-QUALIFICAÇÃO ----------------------------------- *
   * Todo botão de WhatsApp abre este formulário antes de redirecionar.
   *
   * COLE AQUI a URL do Apps Script depois de implantar (passo a passo no
   * arquivo apps-script/COMO-INSTALAR.md). Ela termina em /exec.
   *
   * Enquanto estiver vazio o site continua funcionando: o formulário aparece
   * normal e os dados vão dentro da mensagem do WhatsApp — só não são
   * gravados na planilha.
   * -------------------------------------------------------------------- */
  formulario: {
    endpoint: "https://script.google.com/macros/s/AKfycbyd_pS_hHSAF8D6Pxer5TQKcj0DuR9zxq7BEk6mYtfepjY-1Z4o4gGOKi8dgjRI5tB65Q/exec",

    // Dias antes de perguntar de novo a quem já preencheu. 0 = sempre perguntar.
    lembrarPorDias: 7,

    // Faixas de investimento (o filtro que separa curioso de cliente).
    investimento: [
      "R$ 990 a R$ 1.500",
      "R$ 1.500 a R$ 3.000",
      "R$ 3.000 a R$ 6.000",
      "Acima de R$ 6.000",
      "Ainda não sei"
    ],

    // Faixa que só existe para certos serviços, conforme a tabela de preços
    // de 22/12/2026. A opção some quando a pessoa escolhe outro serviço.
    // Chave = texto exato da faixa, valor = lista de serviços que a liberam.
    investimentoRestrito: {
      "R$ 990 a R$ 1.500": ["Landing Page", "Outro"],
      "R$ 1.500 a R$ 3.000": ["Landing Page", "One Page", "Site Institucional", "Página Bio", "Outro"]
    },

    // Urgência
    prazo: [
      "O quanto antes",
      "Nas próximas semanas",
      "Daqui a 1 ou 2 meses",
      "Só pesquisando por enquanto"
    ]
  },

  /* ---- RASTREAMENTO (só carrega depois do aceite no banner de cookies) -- *
   * Cole aqui os IDs DA APNS SITES. Não use os do 21Monteiro: cada site
   * tem o seu, para as campanhas e o público não se misturarem.
   *   gtm:   ID do contêiner do Google Tag Manager, ex.: "GTM-ABC1234"
   *   pixel: ID do Pixel da Meta (Gerenciador de Eventos), só números
   * Vazio = a ferramenta não carrega. O site funciona normal.
   * -------------------------------------------------------------------- */
  rastreamento: {
    gtm: "GTM-TN4QDK8L",
    pixel: "1472882568243160",
    politicaCookies: "/politica-de-cookies/"
  },

  /* ---- DADOS LEGAIS (aparecem no rodapé e nas políticas) ---------------- */
  empresa: {
    nome: "APNS Sites",
    responsavel: "Vitor da Silva Monteiro",
    cnpj: "69.586.869/0001-66",
    cidade: "Bragança Paulista/SP"
  },

  /* ---- CONTATO E REDES -------------------------------------------------- */
  contato: {
    whatsapp: "5511950218840",
    email: "apnssites@gmail.com",
    // São duas contas com propósitos diferentes:
    // "sites" fala de trabalho, "pessoal" fala de vida.
    instagramSites:   "https://www.instagram.com/apenasites/",
    instagramPessoal: "https://www.instagram.com/21monteiro_/",
    youtube: "https://www.youtube.com/@21Monteiro",
    behance: "https://www.behance.net/21monteiro"
  },

  /* ---- SERVIÇOS --------------------------------------------------------- *
   * Opções da pergunta "O que você precisa?" do formulário. O texto de cada
   * formato, com o prazo, fica na seção "formatos" do index.html. O nome aqui
   * precisa ser igual ao data-servico do botão de lá.
   * -------------------------------------------------------------------- */
  servicos: [
    { titulo: "Landing Page" },
    { titulo: "One Page" },
    { titulo: "Site Institucional" },
    { titulo: "Site Interativo" },
    { titulo: "Loja Virtual" },
    { titulo: "Página Bio" }
  ],

  /* ---- PROJETOS --------------------------------------------------------- *
   * A ordem daqui é a ordem do site. Os dois primeiros aparecem maiores e os
   * seis primeiros aparecem antes do botão "ver todos".
   *
   * "imagem" / "imagemMobile"     = topo do site no computador e no celular,
   *              que formam o cartão (gerados por ferramentas/capas.py).
   * "completa" / "completaMobile" = print da página inteira, que abre ao
   *              clicar. Sem print de celular, apague os dois campos Mobile.
   * "link"       = site no ar. Deixe "" se não houver.
   * "credito"    = trabalho entregue por intermédio de uma agência.
   * "conceitual" = true quando não é cliente. O cartão mostra
   *              "Projeto conceitual".
   * -------------------------------------------------------------------- */
  projetos: [
    {
      imagem: "/assets/img/capa-wedson.webp",
      completa: "/assets/img/proj-wedson-completo.webp",
      imagemMobile: "/assets/img/capa-wedson-mobile.webp",
      completaMobile: "/assets/img/proj-wedson-mobile-completo.jpg",
      cliente: "Wedson GBS",
      categoria: "Landing Page",
      descricao: "Leva o empresário a dois caminhos, curso ou mentoria, e separa quem ainda está começando antes do contato.",
      link: "https://wedsongbs.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-editoracoerencia.webp",
      completa: "/assets/img/proj-editoracoerencia-completo.webp",
      imagemMobile: "/assets/img/capa-editoracoerencia-mobile.webp",
      completaMobile: "/assets/img/proj-editoracoerencia-mobile-completo.webp",
      cliente: "Editora Coerência",
      categoria: "Institucional",
      descricao: "Vitrine dos lançamentos da editora, com o catálogo organizado e caminho curto até a compra.",
      link: "https://editoracoerencia.com.br/",
      credito: "Via agência Realiize"
    },
    {
      imagem: "/assets/img/capa-ift.webp",
      completa: "/assets/img/proj-ift-completo.webp",
      imagemMobile: "/assets/img/capa-ift-mobile.webp",
      completaMobile: "/assets/img/proj-ift-mobile-completo.jpg",
      cliente: "IFT Escola de Pregadores",
      categoria: "Landing Page",
      descricao: "Inscrição da turma 2026, com grade, professores e matrícula em uma página só.",
      link: "https://iftescoladepregadores.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-conveniocerto.webp",
      completa: "/assets/img/proj-conveniocerto-completo.webp",
      imagemMobile: "/assets/img/capa-conveniocerto-mobile.webp",
      completaMobile: "/assets/img/proj-conveniocerto-mobile-completo.webp",
      cliente: "Convênio Certo",
      categoria: "Institucional",
      descricao: "Organiza os planos de saúde e facilita o contato de quem procura convênio.",
      link: "https://conveniocerto.com.br/",
      credito: "Via agência Realiize"
    },
    {
      imagem: "/assets/img/capa-futureof.webp",
      completa: "/assets/img/proj-futureof-completo.webp",
      imagemMobile: "/assets/img/capa-futureof-mobile.webp",
      completaMobile: "/assets/img/proj-futureof-mobile-completo.jpg",
      cliente: "Future.of",
      categoria: "Landing Page",
      descricao: "Página de um encontro presencial de empreendedores, com programação, dúvidas e ingresso no mesmo lugar.",
      link: "https://futureof.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-nkrtintas.webp",
      completa: "/assets/img/proj-nkrtintas-completo.webp",
      imagemMobile: "/assets/img/capa-nkrtintas-mobile.webp",
      completaMobile: "/assets/img/proj-nkrtintas-mobile-completo.webp",
      cliente: "NKR Tintas",
      categoria: "Loja Virtual",
      descricao: "Loja de tintas com catálogo por categoria e ajuda para quem não sabe qual tinta comprar.",
      link: "https://nkrtintasloja.com.br/",
      credito: "Via agência Realiize"
    },
    {
      imagem: "/assets/img/capa-vaccaroco.webp",
      completa: "/assets/img/proj-vaccaroco-completo.webp",
      imagemMobile: "/assets/img/capa-vaccaroco-mobile.webp",
      completaMobile: "/assets/img/proj-vaccaroco-mobile-completo.webp",
      cliente: "Vaccaro Company",
      categoria: "Institucional",
      descricao: "Apresenta um grupo de energia para clientes de grande porte, com operação e usinas organizadas.",
      link: "https://vaccarocompany.com.br/",
      credito: "Via agência Realiize"
    },
    {
      imagem: "/assets/img/capa-realiize.webp",
      completa: "/assets/img/proj-realiize-completo.webp",
      imagemMobile: "/assets/img/capa-realiize-mobile.webp",
      completaMobile: "/assets/img/proj-realiize-mobile-completo.jpg",
      cliente: "Realiize",
      categoria: "Institucional",
      descricao: "Explica o método da agência e leva a empresa interessada até o pedido de diagnóstico.",
      link: "https://realiize.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-dompet.webp",
      completa: "/assets/img/proj-dompet-completo.webp",
      imagemMobile: "/assets/img/capa-dompet-mobile.webp",
      completaMobile: "/assets/img/proj-dompet-mobile-completo.jpg",
      cliente: "Dom Pet Resort",
      categoria: "Institucional",
      descricao: "Mostra a estrutura do resort e leva o tutor para a reserva no WhatsApp.",
      link: "https://dompetresort.com.br/",
      credito: "Via agência Realiize"
    },
    {
      imagem: "/assets/img/capa-vaccaroconsulting.webp",
      completa: "/assets/img/proj-vaccaroconsulting-completo.webp",
      imagemMobile: "/assets/img/capa-vaccaroconsulting-mobile.webp",
      completaMobile: "/assets/img/proj-vaccaroconsulting-mobile-completo.jpg",
      cliente: "Vaccaro Consulting",
      categoria: "Landing Page",
      descricao: "Recebe a conta de energia da empresa para análise, direto pela página.",
      link: "https://vaccaroconsulting.com.br/",
      credito: "Via agência Realiize"
    },
    {
      imagem: "/assets/img/capa-fivon.webp",
      completa: "/assets/img/proj-fivon-completo.webp",
      imagemMobile: "/assets/img/capa-fivon-mobile.webp",
      completaMobile: "/assets/img/proj-fivon-mobile-completo.webp",
      cliente: "Fivon Marketing",
      categoria: "Institucional",
      descricao: "Apresenta a agência e conduz a empresa até a consultoria.",
      link: "https://fivonmarketing.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-dominicci.webp",
      completa: "/assets/img/proj-dominicci-completo.webp",
      imagemMobile: "/assets/img/capa-dominicci-mobile.webp",
      completaMobile: "/assets/img/proj-dominicci-mobile-completo.webp",
      cliente: "Dominicci Contabilidade",
      categoria: "Institucional",
      descricao: "Mostra os serviços contábeis e encurta o caminho entre a dúvida e o contato.",
      link: "https://dominiccicontabilidade.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-camisetas.webp",
      completa: "/assets/img/proj-camisetas-completo.webp",
      imagemMobile: "/assets/img/capa-camisetas-mobile.webp",
      completaMobile: "/assets/img/proj-camisetas-mobile-completo.jpg",
      cliente: "Camisetas para Corrida",
      categoria: "Landing Page",
      descricao: "Camisetas esportivas personalizadas, com o pedido feito direto pelo WhatsApp.",
      link: "https://camisetasparacorrida.com.br/",
      credito: "Via agência First/Fivon"
    },
    {
      imagem: "/assets/img/capa-essencia.webp",
      completa: "/assets/img/proj-essencia-completo.webp",
      imagemMobile: "/assets/img/capa-essencia-mobile.webp",
      completaMobile: "/assets/img/proj-essencia-mobile-completo.webp",
      cliente: "Essência Audiovisual",
      categoria: "Landing Page",
      descricao: "Página da produtora, para quem procura vídeo profissional pedir uma conversa.",
      link: "https://essenciaudiovisual.com.br/",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-equilibrium.webp",
      completa: "/assets/img/proj-equilibrium-completo.webp",
      cliente: "Equilibrium",
      categoria: "Página Bio",
      descricao: "Todos os canais da marca em um link só, para a bio do Instagram.",
      link: "",
      credito: ""
    },
    {
      imagem: "/assets/img/capa-frutograo.webp",
      completa: "/assets/img/proj-frutograo-completo.webp",
      imagemMobile: "/assets/img/capa-frutograo-mobile.webp",
      completaMobile: "/assets/img/proj-frutograo-mobile-completo.webp",
      cliente: "Fruto Grão Café",
      categoria: "Loja Virtual",
      descricao: "Loja de cafés em que a pessoa escolhe a torra, a moagem e o kit sem sair da página.",
      link: "",
      credito: "",
      conceitual: true
    },
    {
      imagem: "/assets/img/capa-monteirosbarber.webp",
      completa: "/assets/img/proj-monteirosbarber-completo.webp",
      imagemMobile: "/assets/img/capa-monteirosbarber-mobile.webp",
      completaMobile: "/assets/img/proj-monteirosbarber-mobile-completo.jpg",
      cliente: "Monteiro's Barber",
      categoria: "Site com agendamento",
      descricao: "Barbearia fictícia em que o cliente escolhe o corte, o barbeiro e o horário pelo site.",
      link: "https://monteiros-barber.netlify.app/",
      credito: "",
      conceitual: true
    },
    {
      imagem: "/assets/img/capa-doomsday.webp",
      completa: "/assets/img/proj-doomsday-completo.webp",
      imagemMobile: "/assets/img/capa-doomsday-mobile.webp",
      completaMobile: "/assets/img/proj-doomsday-mobile-completo.webp",
      cliente: "Doomsday",
      categoria: "Site Interativo",
      descricao: "Estudo de página de lançamento de filme, sem vínculo com a Marvel ou a Disney.",
      link: "",
      credito: "",
      conceitual: true
    }
  ],

  /* ---- DEPOIMENTOS ------------------------------------------------------ *
   * LISTA VAZIA = a seção inteira some do site, junto com o link dela no
   * menu (desktop e mobile). Nada mais precisa ser mexido.
   *
   * Para reativar: apague os [] e cole os blocos de volta, no formato:
   *   {
   *     foto: "/assets/img/cliente-ana.webp",
   *     nome: "Ana Ribeiro",
   *     cargo: "Proprietária · Studio Bella",
   *     texto: "Em duas semanas o site estava no ar e já trouxe cliente.",
   *     nota: 5
   *   }
   * -------------------------------------------------------------------- */
  depoimentos: [],

  /* A página de links (bio) agora mora no site do 21Monteiro:
     https://21monteiro.com.br/ — por isso não há bioLinks aqui. */
  bioLinks: []
};

/* Um `const` no topo de um script clássico NÃO vira propriedade de window
   (só `var` e funções fazem isso). Expomos explicitamente para o main.js. */
window.DADOS = DADOS;

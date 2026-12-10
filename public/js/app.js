(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var body = document.body;

  /* ================= dados ================= */
  var RUNGS = [
    { title: "Pedir melhor a uma ferramenta pronta",
      desc: "Um bom pedido, numa ferramenta que você já tem.",
      full: "Antes de comprar ou construir qualquer coisa, vale aprender a pedir do jeito certo para a ferramenta que você já usa. Contexto, objetivo e formato da resposta mudam tudo — e muitas vezes isso já resolve.",
      ex: "Transformar \u201Cescreva um texto\u201D em um pedido com tom, tamanho e prazo definidos — e receber uma resposta pronta para usar.",
      tag: "Muitas vezes basta aqui",
      tipo: "Escolher ou aprender a usar ferramentas de IA" },
    { title: "Automatizar uma tarefa repetitiva",
      desc: "Conectar ferramentas para o trabalho acontecer sozinho.",
      full: "Quando a tarefa se repete sempre do mesmo jeito, dá para conectar as ferramentas que você já usa e deixar o trabalho acontecer sozinho, seguindo regras claras que você define.",
      ex: "Formulário preenchido \u2192 dados vão para a planilha \u2192 cliente recebe a confirmação. Sem ninguém copiar e colar.",
      tag: "",
      tipo: "Automação de tarefas" },
    { title: "Chatbot ou assistente com seus documentos",
      desc: "Responde clientes ou equipe com o que a empresa sabe.",
      full: "Um assistente que responde com base nos documentos da sua empresa — contratos, manuais, tabelas — em vez de inventar respostas. Atende clientes ou ajuda a equipe, a qualquer hora.",
      ex: "Um cliente pergunta sobre uma cláusula às 22h e recebe a resposta baseada no contrato, na hora.",
      tag: "",
      tipo: "Assistente com os meus documentos (RAG)" },
    { title: "Agente de IA",
      desc: "Executa tarefas em várias etapas, tomando decisões pelo caminho.",
      full: "O degrau mais alto: a IA recebe um objetivo, decide os passos e executa tarefas usando outras ferramentas. É o mais poderoso — e também o que mais custa e exige acompanhamento. Só vale quando os degraus de baixo não resolvem.",
      ex: "O agente lê as mensagens da semana, organiza os pedidos numa planilha e avisa quem precisa agir.",
      tag: "",
      tipo: "Agente de IA" }
  ];

  var SERVICES = [
    { title: "Consultoria e orientação",
      desc: "Conversamos sobre a sua rotina e identificamos onde a IA realmente ajuda, e também onde ela não ajuda.",
      ex: "Uma conversa sobre a sua rotina para mapear onde a IA ajuda — e onde ela não ajuda. A ideia é que você saia com um caminho mais claro, não com uma lista de compras.",
      foot: "Ponto de partida de qualquer projeto",
      tipo: "Não sei por onde começar" },
    { title: "Escolha e uso de ferramentas",
      desc: "Existem dezenas de ferramentas de IA. Indico a que combina com a sua necessidade e ensino a usar bem.",
      ex: "Você sai sabendo qual ferramenta usar para cada tarefa — texto, imagem, reuniões — e como pedir do jeito certo para ela responder bem.",
      foot: "Assistentes, texto, imagem, reuniões",
      tipo: "Escolher ou aprender a usar ferramentas de IA" },
    { title: "Atendimento automático",
      desc: "Um assistente que responde seus clientes pelo WhatsApp ou pelo site, a qualquer hora, com as informações do seu negócio.",
      ex: "Cliente pergunta o horário de funcionamento às 22h no WhatsApp e recebe a resposta na hora, com as informações do seu negócio.",
      foot: "Termo técnico: chatbot",
      tipo: "Atendimento automático (chatbot)" },
    { title: "Assistente com os seus documentos",
      desc: "Uma IA que responde perguntas com base em contratos, manuais e arquivos da sua empresa, em vez de inventar respostas.",
      ex: "\u201CQuantos dias de férias o contrato prevê?\u201D — a resposta vem do documento da empresa, não da imaginação da IA.",
      foot: "Termo técnico: RAG",
      tipo: "Assistente com os meus documentos (RAG)" },
    { title: "Ajudantes que executam tarefas",
      desc: "Programas que recebem um objetivo e cuidam das etapas por você: pesquisar, organizar, responder e avisar.",
      ex: "O ajudante pesquisa, organiza e avisa quem precisa agir — você só confere o resultado final.",
      foot: "Termo técnico: agente de IA",
      tipo: "Agente de IA" },
    { title: "Automação de tarefas",
      desc: "Tire do seu caminho o trabalho repetitivo: planilhas, e-mails, cadastros e relatórios.",
      ex: "Planilha, e-mail e cadastro atualizados sozinhos, seguindo as regras que você definiu — sem copiar e colar.",
      foot: "Muitas vezes a melhor resposta",
      tipo: "Automação de tarefas" }
  ];

  var STEPS = [
    { title: "Conversa inicial", desc: "Você conta o que precisa, no seu ritmo e com as suas palavras." },
    { title: "Diagnóstico", desc: "Analiso o cenário e aponto a opção mais simples que resolve." },
    { title: "Proposta clara", desc: "Você recebe o que será feito, como e por quê, sem termos técnicos desnecessários." },
    { title: "Entrega e acompanhamento", desc: "Coloco em prática e ensino você ou a sua equipe a usar no dia a dia." }
  ];

  var TERMS = [
    { id: "ia", label: "O que é IA?", title: "O que é inteligência artificial?",
      short: "São programas de computador capazes de fazer tarefas que normalmente exigiriam inteligência humana, como entender um texto, escrever uma resposta ou reconhecer uma imagem.",
      example: "Você pede a um assistente que resuma um e-mail longo. Ele lê o texto e devolve só o essencial.",
      when: "Quando existem tarefas com texto, imagens ou dados que tomam tempo e seguem algum padrão.",
      not: "Quando uma regra simples ou uma planilha já resolve. Nem todo problema precisa de IA." },
    { id: "chatbot", label: "O que é chatbot?", title: "O que é um chatbot?",
      short: "É um programa que conversa com as pessoas por mensagem, no site ou no WhatsApp, para tirar dúvidas ou fazer atendimentos.",
      example: "Um cliente pergunta o horário de funcionamento às 22h e recebe a resposta na hora, sem esperar ninguém.",
      when: "Quando muitas pessoas fazem as mesmas perguntas todos os dias.",
      not: "Quando cada atendimento é muito particular e exige uma pessoa desde o início, ou quando uma página de perguntas frequentes já basta." },
    { id: "rag", label: "O que é RAG?", title: "O que é RAG?",
      short: "É a sigla, em inglês, para geração aumentada por recuperação de informações. Antes de responder, a IA consulta os seus documentos e usa o que encontrou na resposta.",
      example: "Um funcionário pergunta quantos dias de férias o contrato prevê. A IA busca no documento da empresa e responde com base nele.",
      when: "Quando a IA precisa responder com informações específicas do seu negócio, que ela não conhece por conta própria.",
      not: "Quando a base de informações é pequena. Às vezes colar o texto na conversa já funciona." },
    { id: "agente", label: "O que é agente de IA?", title: "O que é um agente de IA?",
      short: "É uma IA que não apenas responde. Ela recebe um objetivo, decide os passos e executa tarefas usando outras ferramentas.",
      example: "Você pede para organizar os pedidos da semana. O agente lê as mensagens, atualiza a planilha e avisa quem precisa agir.",
      when: "Quando a tarefa tem várias etapas e depende de decisões ao longo do caminho.",
      not: "Quando as etapas são sempre as mesmas. Uma automação simples é mais barata, mais previsível e mais fácil de manter." },
    { id: "prompt", label: "O que é prompt?", title: "O que é um prompt?",
      short: "É a instrução que você escreve para a IA. Quanto mais claro o pedido, melhor a resposta.",
      example: "Em vez de pedir \u201Cescreva um texto\u201D, pedir \u201Cescreva um e-mail de três linhas, em tom educado, cobrando uma resposta até sexta\u201D.",
      when: "Sempre que você usar qualquer assistente de IA.",
      not: "Ele nunca deixa de importar, mas muitas vezes aprender a pedir bem já resolve e dispensa algo maior." },
    { id: "automacao", label: "O que é automação?", title: "O que é automação?",
      short: "É deixar o computador fazer sozinho um trabalho repetitivo, seguindo regras que você definiu.",
      example: "Toda vez que um cliente preenche um formulário, os dados vão para a planilha e ele recebe um e-mail de confirmação.",
      when: "Quando a mesma tarefa se repete todos os dias do mesmo jeito.",
      not: "Quando a tarefa muda a cada vez e exige julgamento. Nesse caso a IA pode entrar como complemento." }
  ];

  /* ================= pulso de energia no clique =================
     Feedback visual instantâneo e não-bloqueante: um anel de energia
     com faíscas nasce no ponto exato do toque/clique, enquanto a ação
     acontece na hora — nada de tela de espera ou contador. */
  function spawnPulse(x, y) {
    if (reduceMotion) return;
    var ring = document.createElement("span");
    ring.className = "click-pulse";
    ring.setAttribute("aria-hidden", "true");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    document.body.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 620);
    for (var i = 0; i < 6; i++) {
      var sp = document.createElement("span");
      sp.className = "click-spark";
      sp.setAttribute("aria-hidden", "true");
      var ang = (i / 6) * Math.PI * 2 + Math.random() * 0.5;
      var dist = 34 + Math.random() * 26;
      sp.style.left = x + "px";
      sp.style.top = y + "px";
      sp.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      sp.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      document.body.appendChild(sp);
      (function (el) { setTimeout(function () { el.remove(); }, 560); })(sp);
    }
  }
  document.addEventListener("pointerdown", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("a, button, select, input, textarea, label, [role='tab']")) {
      spawnPulse(e.clientX, e.clientY);
    }
  }, { passive: true });

  /* As ações executam imediatamente, sem tela de loading:
     o movimento fica por conta do pulso no clique e das animações
     de abertura de cada painel. */
  function hudTransition(duration, label, done) { done(); }

  /* ================= abertura ================= */
  var intro = document.getElementById("intro");
  var introStage = document.getElementById("intro-stage");
  var introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    intro.classList.add("gone");
    body.classList.add("ready");
  }
  if (reduceMotion) {
    body.classList.add("noanim");
    finishIntro();
  } else {
    for (var i = 0; i < 26; i++) {
      var pt = document.createElement("span");
      pt.className = "intro-pt";
      var a = Math.random() * Math.PI * 2;
      var rO = 46 + Math.random() * 42; /* % da largura do palco */
      var aT = (i / 26) * Math.PI * 2;
      pt.style.setProperty("--sx", "calc(" + Math.cos(a) * rO + "cqw)");
      pt.style.left = "50%"; pt.style.top = "50%";
      pt.style.setProperty("--sx", (Math.cos(a) * (180 + Math.random() * 160)) + "px");
      pt.style.setProperty("--sy", (Math.sin(a) * (180 + Math.random() * 160)) + "px");
      pt.style.setProperty("--tx", (Math.cos(aT) * 132) + "px");
      pt.style.setProperty("--ty", (Math.sin(aT) * 132) + "px");
      pt.style.animationDelay = (Math.random() * 0.35) + "s";
      introStage.appendChild(pt);
    }
    requestAnimationFrame(function () { intro.classList.add("play"); });
    setTimeout(function () { intro.classList.add("zoom"); }, 1750);
    setTimeout(finishIntro, 2650);
    setTimeout(finishIntro, 4200); /* trava de segurança: a home sempre abre */
    document.getElementById("skip-intro").addEventListener("click", finishIntro);
    intro.addEventListener("click", function (e) { if (e.target === intro) finishIntro(); });
  }

  /* ================= navegação ================= */
  var menuBtn = document.getElementById("menu-btn");
  var menuSheet = document.getElementById("menu-sheet");
  menuBtn.addEventListener("click", function () {
    var open = menuSheet.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  function goTo(hash) {
    var target = document.querySelector(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
  document.querySelectorAll("[data-nav]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var hash = link.getAttribute("href");
      if (!hash || hash.charAt(0) !== "#") return;
      e.preventDefault();
      menuSheet.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      if (reduceMotion) { goTo(hash); return; }
      hudTransition(650, "Navegando", function () { goTo(hash); });
    });
  });

  /* ambientes + aba ativa */
  var navLinks = document.querySelectorAll(".pill-nav a[data-nav][href]");
  var envIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      body.setAttribute("data-env", en.target.getAttribute("data-env") || "inicio");
      var id = "#" + en.target.id;
      navLinks.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === id); });
    });
  }, { rootMargin: "-42% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(function (s) { envIO.observe(s); });

  /* barra de progresso de leitura */
  var progress = document.getElementById("scroll-progress");
  var heroH1 = document.querySelector(".hero h1");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    progress.style.width = (p * 100) + "%";
    if (!reduceMotion && heroH1) {
      var y = Math.min(window.scrollY, 600);
      heroH1.style.transform = "translateY(" + (y * 0.12) + "px) scale(" + (1 - y * 0.00012) + ")";
      heroH1.style.opacity = String(1 - y * 0.0009);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* reveal on scroll */
  if ("IntersectionObserver" in window && !reduceMotion) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px 22% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { rio.observe(el); });
    /* trava de segurança: nada fica escondido se o scroll não disparar */
    setTimeout(function () {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    }, 6500);
  } else {
    body.classList.add("noanim");
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ================= degraus ================= */
  var ladder = document.getElementById("ladder");
  var rungPanel = document.getElementById("rung-panel");
  var currentRung = -1;
  RUNGS.forEach(function (r, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "rung";
    b.setAttribute("aria-expanded", "false");
    var bars = "";
    for (var k = 0; k < 4; k++) bars += "<i class='" + (k <= i ? "on" : "") + "'></i>";
    b.innerHTML = "<span class='num'>0" + (i + 1) + "</span><h3>" + r.title + "</h3><p>" + r.desc + "</p>" +
      "<span class='bars' aria-hidden='true'>" + bars + "</span><span class='open-hint'>Toque para abrir</span>";
    b.addEventListener("click", function () { openRung(i); });
    ladder.appendChild(b);
  });
  function openRung(i) {
    if (i === currentRung && rungPanel.classList.contains("open")) return;
    hudTransition(1200, "Analisando degrau", function () {
      currentRung = i;
      var r = RUNGS[i];
      ladder.querySelectorAll(".rung").forEach(function (el, j) {
        el.setAttribute("aria-expanded", j === i ? "true" : "false");
      });
      document.getElementById("rung-kicker").textContent = "Degrau 0" + (i + 1) + " de 4";
      document.getElementById("rung-title").textContent = r.title;
      document.getElementById("rung-desc").textContent = r.full;
      document.getElementById("rung-ex").textContent = r.ex;
      var tag = document.getElementById("rung-tag");
      tag.hidden = !r.tag; tag.textContent = r.tag || "";
      rungPanel.classList.remove("open"); void rungPanel.offsetWidth;
      rungPanel.classList.add("open");
      rungPanel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });
  }
  document.getElementById("rung-cta").addEventListener("click", function () {
    if (currentRung < 0) return;
    prefillAndGo(RUNGS[currentRung].tipo);
  });

  /* ================= serviços ================= */
  var grid = document.getElementById("services-grid");
  var svcPanel = document.getElementById("service-panel");
  var currentSvc = -1;
  SERVICES.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "service";
    b.style.setProperty("--i", i);
    b.innerHTML = "<span class='go' aria-hidden='true'>→</span><p class='n'>/ 0" + (i + 1) + "</p><h3>" + s.title + "</h3><p>" + s.desc + "</p><p class='foot'>" + s.foot + "</p>";
    b.addEventListener("click", function () { openService(i); });
    /* profundidade: inclina com o mouse */
    if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
      b.addEventListener("mousemove", function (e) {
        var rect = b.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        b.style.transform = "rotateY(" + (x * 9) + "deg) rotateX(" + (-y * 9) + "deg) translateY(-4px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    }
    grid.appendChild(b);
  });
  function openService(i) {
    hudTransition(1400, "Abrindo serviço", function () {
      currentSvc = i;
      var s = SERVICES[i];
      document.getElementById("svc-kicker").textContent = "Serviço 0" + (i + 1) + " de 6";
      document.getElementById("svc-title").textContent = s.title;
      document.getElementById("svc-desc").textContent = s.desc;
      document.getElementById("svc-ex").textContent = s.ex;
      svcPanel.classList.remove("open"); void svcPanel.offsetWidth;
      svcPanel.classList.add("open");
      svcPanel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });
  }
  document.getElementById("svc-close").addEventListener("click", function () {
    svcPanel.classList.remove("open"); currentSvc = -1;
  });
  document.getElementById("svc-cta").addEventListener("click", function () {
    if (currentSvc < 0) return;
    prefillAndGo(SERVICES[currentSvc].tipo);
  });

  /* ================= como funciona ================= */
  var tabsWrap = document.getElementById("step-tabs");
  var stepBody = document.getElementById("step-body");
  var currentStep = 0, autoTimer = null, userTouched = false;
  STEPS.forEach(function (s, i) {
    var t = document.createElement("button");
    t.type = "button";
    t.className = "step-tab";
    t.setAttribute("role", "tab");
    t.setAttribute("aria-selected", i === 0 ? "true" : "false");
    t.innerHTML = "<span class='sn'>0" + (i + 1) + "</span>" + s.title;
    t.addEventListener("click", function () { userTouched = true; stopAuto(); showStep(i, true); });
    tabsWrap.appendChild(t);
  });
  function showStep(i, animate) {
    currentStep = (i + STEPS.length) % STEPS.length;
    tabsWrap.querySelectorAll(".step-tab").forEach(function (t, j) {
      t.setAttribute("aria-selected", j === currentStep ? "true" : "false");
    });
    document.getElementById("step-bar").style.width = ((currentStep + 1) / STEPS.length * 100) + "%";
    document.getElementById("step-kicker").textContent = "Passo " + (currentStep + 1) + " de 4";
    document.getElementById("step-title").textContent = STEPS[currentStep].title;
    document.getElementById("step-desc").textContent = STEPS[currentStep].desc;
    document.getElementById("step-next").textContent = currentStep === STEPS.length - 1 ? "Recomeçar ↺" : "Avançar →";
    if (animate && !reduceMotion) {
      stepBody.classList.remove("swap"); void stepBody.offsetWidth; stepBody.classList.add("swap");
    }
  }
  function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
  document.getElementById("step-next").addEventListener("click", function () {
    userTouched = true; stopAuto();
    hudTransition(800, "Avançando", function () { showStep(currentStep + 1, true); });
  });
  document.getElementById("step-prev").addEventListener("click", function () {
    userTouched = true; stopAuto(); showStep(currentStep - 1, true);
  });
  showStep(0, false);
  if (!reduceMotion) {
    autoTimer = setInterval(function () { if (!userTouched) showStep(currentStep + 1, true); }, 4600);
  }

  /* ================= IA sem mistério ================= */
  var termsList = document.getElementById("terms-list");
  var termPanel = document.getElementById("term-panel");
  var currentTerm = "ia";
  TERMS.forEach(function (t) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "term-btn";
    b.setAttribute("aria-pressed", t.id === currentTerm ? "true" : "false");
    b.innerHTML = t.label + "<span class='arr' aria-hidden='true'>→</span>";
    b.addEventListener("click", function () { openTerm(t.id); });
    termsList.appendChild(b);
  });
  function fillTerm(t) {
    document.getElementById("term-title").textContent = t.title;
    document.getElementById("term-short").textContent = t.short;
    document.getElementById("term-example").textContent = t.example;
    document.getElementById("term-when").textContent = t.when;
    document.getElementById("term-not").textContent = t.not;
  }
  function openTerm(id) {
    if (id === currentTerm) return;
    hudTransition(1000, "Decodificando termo", function () {
      currentTerm = id;
      var t = TERMS.filter(function (x) { return x.id === id; })[0] || TERMS[0];
      termsList.querySelectorAll(".term-btn").forEach(function (b, j) {
        b.setAttribute("aria-pressed", TERMS[j].id === id ? "true" : "false");
      });
      fillTerm(t);
      termPanel.classList.remove("scan", "swap-in"); void termPanel.offsetWidth;
      termPanel.classList.add("scan", "swap-in");
    });
  }
  fillTerm(TERMS[0]);

  /* ================= contato (modal) ================= */
  var SUPABASE_FN = "https://klqpjgifvjuomxqaitbn.supabase.co/functions/v1/contato";
  var modal = document.getElementById("form-modal");
  var form = document.getElementById("contact-form");
  var fstep1 = document.getElementById("fstep-1");
  var fstep2 = document.getElementById("fstep-2");
  var err1 = document.getElementById("err-1");
  var err2 = document.getElementById("err-2");
  var tipoSel = document.getElementById("f-tipo");
  var paisSel = document.getElementById("f-pais");
  var ddiInp = document.getElementById("f-ddi");
  var telInp = document.getElementById("f-tel");
  var emailInp = document.getElementById("f-email");
  var semTel = document.getElementById("f-sem-tel");
  var semTelNote = document.getElementById("sem-tel-note");
  var emailReq = document.getElementById("email-req");
  var lastOpener = null;

  /* países: [ISO, nome, DDI]. "OUT" deixa a pessoa digitar o DDI. */
  var PAISES = [
    ["BR", "Brasil", "55"], ["PT", "Portugal", "351"], ["US", "Estados Unidos / Canadá", "1"],
    ["AR", "Argentina", "54"], ["PY", "Paraguai", "595"], ["UY", "Uruguai", "598"], ["CL", "Chile", "56"],
    ["BO", "Bolívia", "591"], ["PE", "Peru", "51"], ["CO", "Colômbia", "57"], ["VE", "Venezuela", "58"],
    ["EC", "Equador", "593"], ["MX", "México", "52"], ["ES", "Espanha", "34"], ["FR", "França", "33"],
    ["DE", "Alemanha", "49"], ["IT", "Itália", "39"], ["GB", "Reino Unido", "44"], ["IE", "Irlanda", "353"],
    ["CH", "Suíça", "41"], ["NL", "Países Baixos", "31"], ["BE", "Bélgica", "32"], ["JP", "Japão", "81"],
    ["CN", "China", "86"], ["IN", "Índia", "91"], ["AU", "Austrália", "61"], ["AE", "Emirados Árabes", "971"],
    ["AO", "Angola", "244"], ["MZ", "Moçambique", "258"], ["OUT", "Outro país", ""]
  ];
  PAISES.forEach(function (p) {
    var o = document.createElement("option");
    o.value = p[0];
    o.textContent = p[0] === "OUT" ? p[1] : p[1] + " +" + p[2];
    paisSel.appendChild(o);
  });
  paisSel.value = "BR";

  var DDD_BR = "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" ");

  function soDigitos(v) { return String(v || "").replace(/\D/g, ""); }
  function ehBR() { return paisSel.value === "BR"; }

  function maskBR(d) {
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    var ddd = "(" + d.slice(0, 2) + ") ";
    var r = d.slice(2);
    if (d.length <= 10) return ddd + r.slice(0, 4) + (r.length > 4 ? "-" + r.slice(4) : "");
    return ddd + r.slice(0, 5) + "-" + r.slice(5);
  }
  telInp.addEventListener("input", function () {
    if (ehBR()) telInp.value = maskBR(soDigitos(telInp.value));
  });
  paisSel.addEventListener("change", function () {
    ddiInp.hidden = paisSel.value !== "OUT";
    telInp.placeholder = ehBR() ? "(77) 98133-0190" : "Número com DDD/cidade";
    telInp.maxLength = ehBR() ? 16 : 20;
    telInp.value = ehBR() ? maskBR(soDigitos(telInp.value)) : soDigitos(telInp.value);
    if (paisSel.value === "OUT") ddiInp.focus();
  });
  ddiInp.addEventListener("input", function () { ddiInp.value = soDigitos(ddiInp.value).slice(0, 4); });

  function atualizarSemTel() {
    var off = semTel.checked;
    telInp.disabled = off; paisSel.disabled = off; ddiInp.disabled = off;
    semTelNote.hidden = !off;
    emailReq.textContent = off ? "(obrigatório)" : "(ou telefone abaixo)";
    if (off) telInp.value = "";
  }
  semTel.addEventListener("change", atualizarSemTel);

  /* Validação leve no navegador; a validação forte fica no servidor. Devolve o telefone em +DDI... ou "" / null. */
  function telefoneCompleto() {
    var d = soDigitos(telInp.value);
    if (!d) return "";
    if (ehBR()) {
      if (d.charAt(0) === "0") d = d.slice(1);
      if (DDD_BR.indexOf(d.slice(0, 2)) === -1) return null;
      var resto = d.slice(2);
      var ok = (resto.length === 9 && resto.charAt(0) === "9") || (resto.length === 8 && /^[2-5]/.test(resto));
      return ok ? "+55" + d : null;
    }
    var ddi = paisSel.value === "OUT" ? soDigitos(ddiInp.value) : PAISES.filter(function (p) { return p[0] === paisSel.value; })[0][2];
    if (!ddi || d.length < 7 || d.length > 14 || (ddi + d).length > 15) return null;
    return "+" + ddi + d;
  }
  function emailOk(v) { return v.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(v); }

  /* Erros de digitação comuns no e-mail. Final claramente errado bloqueia; provedor parecido pergunta uma vez. */
  var TLD_ERRADO = { con: "com", comm: "com", coom: "com", ocm: "com", cmo: "com", vom: "com", xom: "com" };
  var DOMINIO_PARECIDO = {
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gnail.com": "gmail.com",
    "gamil.com": "gmail.com", "gmail.com.br": "gmail.com", "hotmal.com": "hotmail.com", "hotmai.com": "hotmail.com",
    "hotnail.com": "hotmail.com", "outlok.com": "outlook.com", "outloook.com": "outlook.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "icoud.com": "icloud.com", "iclod.com": "icloud.com"
  };
  var emailJaAvisado = "";
  function erroDeDigitacaoEmail(v) {
    var dom = v.slice(v.lastIndexOf("@") + 1).toLowerCase();
    var tld = dom.slice(dom.lastIndexOf(".") + 1);
    if (TLD_ERRADO[tld]) {
      return { duro: true, msg: "O final \"." + tld + "\" do e-mail parece um erro de digitação. Quis dizer \"" + dom.slice(0, dom.lastIndexOf(".") + 1) + TLD_ERRADO[tld] + "\"?" };
    }
    if (DOMINIO_PARECIDO[dom] && emailJaAvisado !== v) {
      return { duro: false, msg: "Você quis dizer \"" + v.slice(0, v.lastIndexOf("@") + 1) + DOMINIO_PARECIDO[dom] + "\"? Se o e-mail está certo, é só clicar em Continuar de novo." };
    }
    return null;
  }

  function validarEtapa1() {
    var nome = document.getElementById("f-nome").value.trim();
    var email = emailInp.value.trim();
    var tel = semTel.checked ? "" : telefoneCompleto();
    var msg = "";
    if (nome.length < 2) msg = "Preencha o seu nome.";
    else if (email && !emailOk(email)) msg = "Esse e-mail não parece válido. Confira se há erro de digitação.";
    else if (email && erroDeDigitacaoEmail(email)) {
      var er = erroDeDigitacaoEmail(email);
      msg = er.msg;
      if (!er.duro) emailJaAvisado = email;
    }
    else if (tel === null) msg = ehBR()
      ? "Esse telefone não parece válido. Use o DDD e o número, por exemplo (77) 98133-0190."
      : "Esse telefone não parece válido. Confira o país e o número.";
    else if (semTel.checked && !email) msg = "Para eu responder, informe um e-mail válido.";
    else if (!email && !tel) msg = "Informe um telefone ou um e-mail válido, para eu conseguir responder.";
    err1.textContent = msg;
    err1.classList.toggle("show", !!msg);
    return !msg;
  }

  function setStep(n, back) {
    fstep1.classList.toggle("on", n === 1);
    fstep2.classList.toggle("on", n === 2);
    fstep2.classList.toggle("back", !!back);
    document.getElementById("fs-1").classList.toggle("on", n === 1);
    document.getElementById("fs-2").classList.toggle("on", n === 2);
    document.getElementById("fs-bar").style.width = n === 1 ? "50%" : "100%";
  }
  document.getElementById("to-step-2").addEventListener("click", function () {
    if (!validarEtapa1()) return;
    setStep(2, false);
    document.getElementById("f-msg").focus();
  });
  document.getElementById("to-step-1").addEventListener("click", function () { setStep(1, true); });
  /* Enter na etapa 1 avança para a etapa 2 (em vez de tentar enviar o formulário) */
  fstep1.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.tagName === "INPUT" && e.target.type !== "checkbox") {
      e.preventDefault();
      document.getElementById("to-step-2").click();
    }
  });

  var formWrap = document.getElementById("form-wrap");
  var sentWrap = document.getElementById("sent-wrap");
  var sendBtn = document.getElementById("send-btn");
  var errSend = document.getElementById("err-send");
  var sending = false;

  function openForm(tipo, opener) {
    if (tipo) {
      for (var i = 0; i < tipoSel.options.length; i++) {
        if (tipoSel.options[i].value === tipo) { tipoSel.value = tipo; break; }
      }
    }
    lastOpener = opener || document.activeElement;
    if (typeof modal.showModal === "function") {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    document.getElementById("f-nome").focus();
  }
  function closeForm() {
    if (modal.open && modal.close) modal.close(); else modal.removeAttribute("open");
  }
  modal.addEventListener("close", function () {
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  });
  /* clique no fundo escuro fecha */
  modal.addEventListener("click", function (e) { if (e.target === modal) closeForm(); });
  document.getElementById("modal-close").addEventListener("click", closeForm);
  document.getElementById("sent-close").addEventListener("click", closeForm);
  document.querySelectorAll("[data-open-form]").forEach(function (b) {
    b.addEventListener("click", function () { openForm(null, b); });
  });
  function prefillAndGo(tipo) { openForm(tipo, document.getElementById("svc-cta")); }

  function showSent() {
    formWrap.hidden = true;
    sentWrap.hidden = false;
    document.getElementById("sent-title").focus();
  }
  function val(name) {
    var el = form.elements[name];
    return el && el.value ? el.value.trim() : "";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    if (!validarEtapa1()) { setStep(1, true); return; }
    var msg = val("mensagem");
    err2.classList.toggle("show", msg.length < 3);
    errSend.classList.remove("show");
    if (msg.length < 3) return;
    if (val("website")) { showSent(); return; } /* campo isca preenchido: provável robô */
    var corpo = {
      nome: val("nome"), email: val("email"),
      telefone: semTel.checked ? "" : (telefoneCompleto() || ""),
      sem_telefone: semTel.checked,
      tipo: val("tipo"), mensagem: msg
    };
    var utms = window.saisUtms ? window.saisUtms() : {};
    Object.keys(utms).forEach(function (k) { corpo[k] = utms[k]; });
    sending = true;
    sendBtn.disabled = true;
    sendBtn.textContent = "Enviando...";
    fetch(SUPABASE_FN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo)
    }).then(function (r) {
      if (r.status === 429) {
        errSend.textContent = "Muitas tentativas em pouco tempo. Aguarde um pouco e tente de novo, ou me chame no WhatsApp.";
        throw new Error("limite");
      }
      if (r.status === 422) {
        return r.json().then(function (j) {
          var c = j && j.campo;
          setStep(1, true);
          err1.textContent = c === "email" ? "Esse e-mail não parece válido. Confira se há erro de digitação."
            : c === "telefone" ? "Esse telefone não parece válido. Confira o país e o número."
            : "Confira os seus dados: preciso de um telefone ou e-mail válido.";
          err1.classList.add("show");
          throw new Error("validacao");
        });
      }
      if (!r.ok) throw new Error("http " + r.status);
      showSent();
    }).catch(function (e) {
      if (e.message !== "validacao") {
        if (e.message !== "limite") errSend.textContent = "Não consegui enviar agora. Tente de novo ou me chame no WhatsApp.";
        errSend.classList.add("show");
      }
    }).then(function () {
      sending = false;
      sendBtn.disabled = false;
      sendBtn.textContent = "Enviar mensagem";
    });
  });
  document.getElementById("again-btn").addEventListener("click", function () {
    form.reset();
    paisSel.value = "BR"; ddiInp.hidden = true;
    atualizarSemTel();
    err1.classList.remove("show");
    setStep(1, true);
    sentWrap.hidden = true;
    formWrap.hidden = false;
    document.getElementById("f-nome").focus();
  });

  /* ================= rede neural (canvas) ================= */
  var canvas = document.getElementById("net");
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (ctx) {
    var W = 0, H = 0, nodes = [], mouse = { x: -9999, y: -9999 }, raf = null;
    var tint = { r: 18, g: 160, b: 242 };
    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      var count = Math.min(85, Math.max(34, Math.floor(W * H / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: 1 + Math.random() * 1.8
        });
      }
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      var i, j, n, d, dx, dy;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        dx = mouse.x - n.x; dy = mouse.y - n.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 150 && d > 1) { n.x += dx / d * 0.35; n.y += dy / d * 0.35; }
        if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
        if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      }
      for (i = 0; i < nodes.length; i++) {
        for (j = i + 1; j < nodes.length; j++) {
          dx = nodes[i].x - nodes[j].x; dy = nodes[i].y - nodes[j].y;
          d = dx * dx + dy * dy;
          if (d < 12100) {
            ctx.strokeStyle = "rgba(" + tint.r + "," + tint.g + "," + tint.b + "," + (0.16 * (1 - d / 12100)) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = "rgba(140,210,255,.75)";
      for (i = 0; i < nodes.length; i++) {
        ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
      else if (!raf && !reduceMotion) { raf = requestAnimationFrame(frame); }
    });
    resize();
    if (reduceMotion) {
      /* desenha um quadro estático */
      ctx.clearRect(0, 0, W, H);
      frameStatic();
    } else {
      raf = requestAnimationFrame(frame);
    }
    function frameStatic() {
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y, d = dx * dx + dy * dy;
          if (d < 12100) {
            ctx.strokeStyle = "rgba(18,160,242,.10)";
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(140,210,255,.6)";
        ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
})();

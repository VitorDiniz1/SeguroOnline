/* =====================================================
   SeguroOnline - script.js
   Tudo roda no navegador. Nenhuma função aqui envia dados.
   O que fica guardado (só neste aparelho): tema e checklist.
   ===================================================== */

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } }
};

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Tema claro/escuro ---------- */
(function theme() {
  const root = document.documentElement;
  const btn = $("#themeToggle");
  if (!btn) return;
  const saved = store.get("so-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));
  const rotulo = () => { btn.textContent = root.getAttribute("data-theme") === "dark" ? "Tema claro" : "Tema escuro"; };
  rotulo();
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    store.set("so-theme", next);
    rotulo();
  });
})();

/* ---------- Menu mobile ---------- */
(function menu() {
  const btn = $("#menuToggle");
  const nav = $("#menu");
  if (!btn || !nav) return;
  const fechar = () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.textContent = "Menu"; };
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Fechar" : "Menu";
  });
  $$("a", nav).forEach(a => a.addEventListener("click", fechar));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { fechar(); btn.focus(); } });
})();

/* ---------- Link ativo no menu ---------- */
(function observers() {
  const links = $$(".nav a").filter(a => a.getAttribute("href").startsWith("#"));
  if (!links.length || !("IntersectionObserver" in window)) return;
  const byId = {};
  links.forEach(a => { byId[a.getAttribute("href").slice(1)] = a; });

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && byId[e.target.id]) {
        links.forEach(l => l.classList.remove("active"));
        byId[e.target.id].classList.add("active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));
})();

/* ---------- Medidor de força de senha ---------- */
(function password() {
  const input = $("#pwInput");
  if (!input) return;
  const bar = $("#pwBar");
  const label = $("#pwLabel");
  const tips = $("#pwTips");
  const show = $("#pwShow");

  show.addEventListener("click", () => {
    const visible = input.type === "text";
    input.type = visible ? "password" : "text";
    show.textContent = visible ? "Mostrar" : "Ocultar";
    show.setAttribute("aria-pressed", String(!visible));
  });

  const comuns = ["123456", "12345678", "senha", "password", "qwerty", "abc123", "123123", "admin", "brasil", "111111", "iloveyou"];

  function avaliar(pw) {
    if (!pw) return null;
    let pontos = 0;
    const dicas = [];
    const longa = pw.length >= 16; // frase-senha: tamanho compensa a falta de maiúsculas

    if (pw.length >= 8) pontos++; else dicas.push("Use pelo menos 8 caracteres (o ideal é 12 ou mais).");
    if (pw.length >= 12) pontos++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) pontos++; else if (!longa) dicas.push("Misture letras maiúsculas e minúsculas, ou use uma frase-senha mais longa.");
    if (longa) pontos++;
    if (/\d/.test(pw)) pontos++; else dicas.push("Inclua números.");
    if (/[^A-Za-z0-9]/.test(pw)) pontos++; else dicas.push("Inclua símbolos, como ! ? # %.");

    const lower = pw.toLowerCase();
    if (comuns.some(c => lower.includes(c))) { pontos = Math.min(pontos, 1); dicas.unshift("Evite sequências e senhas muito comuns."); }
    if (/(.)\1{2,}/.test(pw)) { pontos = Math.max(0, pontos - 1); dicas.push("Evite repetir o mesmo caractere várias vezes."); }

    return { pontos: Math.min(pontos, 5), dicas };
  }

  const niveis = [
    { txt: "Muito fraca", cor: "var(--risco)", w: 15 },
    { txt: "Fraca", cor: "var(--risco)", w: 35 },
    { txt: "Razoável", cor: "var(--foco-dado)", w: 55 },
    { txt: "Boa", cor: "var(--protecao)", w: 75 },
    { txt: "Forte", cor: "var(--protecao)", w: 90 },
    { txt: "Muito forte", cor: "var(--protecao)", w: 100 }
  ];

  input.addEventListener("input", () => {
    const r = avaliar(input.value);
    tips.innerHTML = "";
    if (!r) {
      bar.style.width = "0";
      label.textContent = "Digite algo para analisar.";
      return;
    }
    const n = niveis[r.pontos];
    bar.style.width = n.w + "%";
    bar.style.background = n.cor;
    label.textContent = "Força: " + n.txt;
    r.dicas.forEach(d => { const li = document.createElement("li"); li.textContent = d; tips.appendChild(li); });
  });
})();

/* ---------- Abas (qualquer grupo com data-tabs) ----------
   Setas esquerda/direita, Home e End trocam de aba, como pede o padrão ARIA. */
(function tabs() {
  $$("[data-tabs]").forEach(grupo => {
    const botoes = $$(".tab", grupo);
    const ativar = (b, focar) => {
      botoes.forEach(x => {
        const ativo = x === b;
        x.classList.toggle("is-active", ativo);
        x.setAttribute("aria-selected", String(ativo));
        x.tabIndex = ativo ? 0 : -1;
        const painel = $("#tab-" + x.dataset.tab);
        if (painel) { painel.hidden = !ativo; painel.classList.toggle("is-active", ativo); }
      });
      if (focar) b.focus();
    };
    botoes.forEach((b, i) => {
      b.addEventListener("click", () => ativar(b, false));
      b.addEventListener("keydown", e => {
        let j = null;
        if (e.key === "ArrowRight") j = (i + 1) % botoes.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + botoes.length) % botoes.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = botoes.length - 1;
        if (j !== null) { e.preventDefault(); ativar(botoes[j], true); }
      });
    });
  });
})();

/* ---------- Acordeão: abre um por vez ---------- */
(function accordion() {
  const itens = $$("#golpesList details");
  itens.forEach(d => d.addEventListener("toggle", () => {
    if (d.open) itens.forEach(o => { if (o !== d) o.open = false; });
  }));
})();

/* ---------- Passo a passo "fui invadido" ---------- */
(function steps() {
  const lista = $$("#steps li");
  const msg = $("#stepsMsg");
  if (!lista.length) return;
  const atualizar = () => {
    let feitos = 0;
    lista.forEach(li => {
      const ok = $("input", li).checked;
      li.classList.toggle("done", ok);
      if (ok) feitos++;
    });
    if (feitos === lista.length) msg.textContent = "Todos os passos concluídos. Continue de olho em movimentações estranhas nas suas contas nos próximos dias.";
    else if (feitos > 0) msg.textContent = feitos + " de " + lista.length + " passos concluídos.";
    else msg.textContent = "";
  };
  lista.forEach(li => $("input", li).addEventListener("change", atualizar));
})();

/* ---------- Checklist com progresso ---------- */
(function checklist() {
  const itens = $$("#checklist-items input");
  if (!itens.length) return;
  const bar = $("#progressBar");
  const prog = $("#progress");
  const txt = $("#progressText");
  const KEY = "so-checklist";

  let salvo = [];
  try { salvo = JSON.parse(store.get(KEY) || "[]"); } catch (e) { salvo = []; }
  itens.forEach(i => { i.checked = salvo.indexOf(i.dataset.k) !== -1; });

  function atualizar(salvar) {
    const marcados = itens.filter(i => i.checked);
    const pct = Math.round((marcados.length / itens.length) * 100);
    bar.style.width = pct + "%";
    prog.setAttribute("aria-valuenow", pct);
    let nivel = marcados.length ? "Já é um começo." : "Comece por um.";
    if (pct >= 90) nivel = "Você está bem protegido.";
    else if (pct >= 60) nivel = "Bom caminho, falta pouco.";
    else if (pct >= 30) nivel = "Dá para melhorar bastante.";
    txt.textContent = marcados.length + " de " + itens.length + " hábitos. " + nivel;
    if (salvar) store.set(KEY, JSON.stringify(marcados.map(i => i.dataset.k)));
  }

  itens.forEach(i => i.addEventListener("change", () => atualizar(true)));
  const reset = $("#resetChecklist");
  if (reset) reset.addEventListener("click", () => { itens.forEach(i => { i.checked = false; }); atualizar(true); });
  atualizar(false);
})();

/* ---------- Autoavaliação: "Como você se compara à turma?" ----------
   As respostas ficam só em memória. Fechou a página, sumiu. */
(function autoavaliacao() {
  const raiz = $("#autoavaliacao");
  const SO = window.SO_DADOS;
  if (!raiz || !SO) return;

  // nível de cada resposta: ok (protege), meio (dá para melhorar), risco
  const PERGUNTAS = [
    { id: "senha_repetida", link: "#senhas", acao: "Use uma senha diferente em cada conta. Comece pelo e-mail e pelo banco.",
      niveis: { "Sim, frequentemente": "risco", "Às vezes": "meio", "Não, utilizo senhas diferentes": "ok" } },
    { id: "guarda_senhas", link: "#senhas", acao: "Experimente um gerenciador de senhas gratuito.",
      niveis: { "Memorizo": "meio", "Salvo em notas do celular ou computador": "risco", "Uso um gerenciador de senhas": "ok", "Anoto em papel": "risco" } },
    { id: "dois_fatores", link: "#duas-etapas", acao: "Ative a verificação em duas etapas, começando pelo e-mail e pelo WhatsApp.",
      niveis: { "Sim, na maioria das contas": "ok", "Sim, em algumas contas": "meio", "Não utilizo": "risco", "Não sei o que é": "risco" } },
    { id: "clicou_link", link: "#quiz", acao: "Treine no quiz para reconhecer mensagens de golpe.",
      niveis: { "Sim": "risco", "Não tenho certeza": "meio", "Não": "ok" } },
    { id: "perfil", link: "#privacidade", acao: "Veja se o perfil precisa mesmo ser público.",
      niveis: { "Privado": "ok", "Público": "meio" } },
    { id: "localizacao", link: "#privacidade", acao: "Desligue a localização em tempo real ou deixe só para amigos próximos.",
      niveis: { "Frequentemente": "risco", "Às vezes": "meio", "Nunca": "ok" } },
    { id: "permissoes_apps", link: "#permissoes", acao: "Revise as permissões dos apps no celular. Leva cinco minutos.",
      niveis: { "Sempre": "ok", "Às vezes": "meio", "Nunca": "risco", "Não sei como verificar": "risco" } },
    { id: "lgpd", link: "#lgpd", acao: "Leia a LGPD em linguagem simples.",
      niveis: { "Sim, conheço seu objetivo": "ok", "Já ouvi falar, mas não sei explicar": "meio", "Nunca ouvi falar": "risco" } },
    { id: "permissoes_dados", link: "#lgpd", acao: "Antes de aceitar, veja quais dados o app pede e para quê.",
      niveis: { "Sempre": "ok", "Às vezes": "meio", "Nunca": "risco" } },
    { id: "reacao_invasao", link: "#invadido", acao: "Leia o passo a passo agora, antes de precisar.",
      niveis: { "Sim": "ok", "Tenho uma ideia, mas não tenho certeza": "meio", "Não": "risco" } }
  ].map(q => ({ ...q, dados: SO.pergunta(q.id) })).filter(q => q.dados);

  const N = SO.D.meta.n;
  const ESTADO = { ok: "Ponto forte", meio: "Dá para melhorar", risco: "Atenção" };
  let passo = 0;
  let respostas = {};

  function comparar(q, valor) {
    const o = q.dados.opcoes.find(x => x.valor === valor);
    const n = o ? o.n : 0;
    const pct = o ? o.pct : 0;
    const nivel = q.niveis[valor];
    const base = n === 0
      ? "Ninguém da turma respondeu assim."
      : `${n} de ${N} alunos (${SO.fmtPct(pct)}) responderam o mesmo que você.`;
    if (nivel === "ok" && n > 0 && pct <= 25) return base + " Você está entre os poucos que fazem isso.";
    if (nivel === "risco" && pct >= 50) return base + " Você está com a maioria, e esse é um dos pontos mais fracos da turma.";
    return base;
  }

  function desenharPasso() {
    const q = PERGUNTAS[passo];
    const escolhida = respostas[q.id];
    const ultimo = passo === PERGUNTAS.length - 1;
    raiz.innerHTML = `
      <p class="aval__passo">Pergunta ${passo + 1} de ${PERGUNTAS.length}</p>
      <div class="aval__barra" aria-hidden="true"><span style="width:${(passo / PERGUNTAS.length) * 100}%"></span></div>
      <fieldset>
        <legend tabindex="-1">${esc(q.dados.pergunta)}</legend>
        <div class="opcoes">
          ${q.dados.opcoes.map((o, i) => `
            <label class="opcao"><input type="radio" name="aval-${q.id}" value="${esc(o.valor)}" ${escolhida === o.valor ? "checked" : ""}> <span>${esc(o.valor)}</span></label>`).join("")}
        </div>
      </fieldset>
      <div class="aval__nav">
        <button class="btn btn--small" type="button" data-voltar ${passo === 0 ? "disabled" : ""}>Voltar</button>
        <button class="btn btn--primary" type="button" data-avancar ${escolhida ? "" : "disabled"}>${ultimo ? "Ver meu resultado" : "Próxima"}</button>
      </div>
      <p class="aval__privado">Suas respostas não são salvas nem enviadas. Ficam só nesta aba enquanto ela estiver aberta.</p>`;

    const avancar = $("[data-avancar]", raiz);
    $$("input", raiz).forEach(r => r.addEventListener("change", () => { respostas[q.id] = r.value; avancar.disabled = false; }));
    $("[data-voltar]", raiz).addEventListener("click", () => { passo--; desenharPasso(); focar("legend"); });
    avancar.addEventListener("click", () => {
      if (ultimo) { desenharResultado(); focar("h3"); }
      else { passo++; desenharPasso(); focar("legend"); }
    });
  }

  function focar(sel) {
    const el = $(sel, raiz);
    if (el) el.focus({ preventScroll: true });
    const topo = raiz.getBoundingClientRect().top;
    if (topo < 70 || topo > window.innerHeight * 0.6) raiz.scrollIntoView({ block: "start" });
  }

  function desenharResultado() {
    const itens = PERGUNTAS.map(q => ({ q, valor: respostas[q.id], nivel: q.niveis[respostas[q.id]] || "meio" }));
    const fortes = itens.filter(i => i.nivel === "ok").length;
    const fracos = itens.filter(i => i.nivel !== "ok");
    const frase = fortes >= 8 ? "Você se protege mais que a maior parte da turma. Veja abaixo o que ainda falta."
      : fortes >= 5 ? "Você já tem uma boa base. Os pontos marcados abaixo são os próximos passos."
      : "Você está parecido com boa parte da turma: muita coisa dá para resolver em poucos minutos. Comece pelos pontos marcados como atenção.";
    // ordena: atenção primeiro, depois "dá para melhorar", depois pontos fortes
    const ordem = { risco: 0, meio: 1, ok: 2 };
    itens.sort((a, b) => ordem[a.nivel] - ordem[b.nivel]);

    raiz.innerHTML = `
      <h3 tabindex="-1">Seu resultado</h3>
      <p class="resultado__placar"><strong>${fortes}</strong> <span>de ${PERGUNTAS.length} respostas são hábitos de proteção.</span></p>
      <p>${frase}</p>
      <ul class="resultado__lista">
        ${itens.map(i => `
          <li class="n-${i.nivel}">
            <p class="resultado__q">${esc(i.q.dados.titulo)}</p>
            <p class="resultado__r">${esc(i.valor)} <span class="resultado__estado">${ESTADO[i.nivel]}</span></p>
            <p class="resultado__c">${esc(comparar(i.q, i.valor))}${i.nivel !== "ok" ? ` <a href="${i.q.link}">${esc(i.q.acao)}</a>` : ""}</p>
          </li>`).join("")}
      </ul>
      <div class="aval__nav">
        <button class="btn btn--small" type="button" data-refazer>Responder de novo</button>
        ${fracos.length ? `<a class="btn btn--primary" href="${fracos[0].q.link}">Começar pelo primeiro ponto</a>` : `<a class="btn btn--primary" href="#dicas">Mandar dicas para a turma</a>`}
      </div>
      <p class="aval__privado">Nada disso foi salvo ou enviado. Se recarregar a página, some.</p>`;
    $("[data-refazer]", raiz).addEventListener("click", () => { passo = 0; respostas = {}; desenharPasso(); focar("legend"); });
  }

  desenharPasso();
})();

/* ---------- Quiz "Isso é golpe?" ----------
   Mensagens inventadas. Nomes, números e endereços são fictícios
   e os "links" são só texto, não dá para clicar. */
(function quiz() {
  const raiz = $("#quizGolpe");
  if (!raiz) return;

  const MENSAGENS = [
    {
      canal: "SMS", contexto: "Chegou de um número curto que você não conhece.",
      de: "29104",
      texto: "BANCO: Compra de R$ 1.249,90 aprovada no cartão final 4821. Não reconhece? Ligue agora para 0800 000 4821 e cancele.",
      golpe: true,
      porque: "É o falso suporte bancário. O número para ligar veio na própria mensagem, e quem atende é o golpista fingindo ser do banco.",
      sinais: ["Pressa: \"ligue agora\".", "Telefone para contato dentro do SMS.", "Não diz nem qual é o banco."],
      fazer: "Abra o app do banco ou ligue para o número que está no cartão."
    },
    {
      canal: "WhatsApp", contexto: "Número que não está salvo, com a foto de perfil da sua amiga Bia.",
      de: "Número novo",
      texto: "oii, sou eu a Bia!! troquei de número, salva esse. to precisando pagar um boleto hj e meu app do banco travou, consegue me fazer um pix de R$ 350? amanhã te devolvo sem falta",
      golpe: true,
      porque: "É o golpe do \"troquei de número\". Pegam a foto da pessoa nas redes e escrevem do jeito dela.",
      sinais: ["Número novo pedindo dinheiro.", "Pressa e uma desculpa para não pagar da própria conta.", "A chave Pix provavelmente vai estar no nome de outra pessoa."],
      fazer: "Ligue para o número antigo da Bia antes de qualquer coisa."
    },
    {
      canal: "SMS", contexto: "Você acabou de instalar o WhatsApp num celular novo e pediu o código.",
      de: "WhatsApp",
      texto: "Seu código do WhatsApp: 482-913. Não compartilhe este código com ninguém.",
      golpe: false,
      porque: "Pode confiar: você pediu o código e ele chegou logo depois. O código serve só para você digitar no app.",
      sinais: ["Chegou porque você pediu.", "Não tem link.", "Avisa para não compartilhar."],
      fazer: "Se alguém pedir esse número depois, aí sim é golpe."
    },
    {
      canal: "E-mail", contexto: "Caiu na caixa de entrada sem você ter comprado nada na loja.",
      de: "MegaOfertas Brasil",
      texto: "QUEIMA DE ESTOQUE: tênis de corrida de R$ 699 por R$ 89,90! Só hoje, últimas 12 unidades. Pagando no Pix ainda ganha frete grátis.",
      link: "megaofertas-oficial.shop/tenis",
      golpe: true,
      porque: "Tem cara de loja virtual falsa. Desconto de quase 90% e empurrão para pagar no Pix são os sinais mais fortes.",
      sinais: ["Preço bom demais.", "Pressão: \"só hoje\", \"últimas unidades\".", "Vantagem para pagar no Pix, que é difícil de contestar."],
      fazer: "Pesquise o nome da loja com a palavra \"reclamações\". Se for comprar, use cartão de crédito."
    },
    {
      canal: "WhatsApp", contexto: "Grupo da turma. Mensagem do número da professora, que já está salvo no seu celular.",
      de: "Prof. Márcia (Química)",
      texto: "Pessoal, a prova de quinta foi adiada para a semana que vem. A data certa vai estar no mural da escola amanhã.",
      golpe: false,
      porque: "Pode confiar: número conhecido, no grupo de sempre, e a mensagem não pede nada.",
      sinais: ["Não pede dinheiro, dados nem clique.", "Dá para confirmar por outro caminho (o mural).", "Número que você já tinha salvo."],
      fazer: "Nada. Só confira o mural amanhã."
    },
    {
      canal: "SMS", contexto: "Chegou de um número de celular desconhecido.",
      de: "Número desconhecido",
      texto: "AVISO: seu CPF tem pendência e será BLOQUEADO em 24h. Evite multa e regularize agora.",
      link: "cpf-regulariza.online/consulta",
      golpe: true,
      porque: "É golpe. Órgão do governo não avisa pendência de CPF por SMS com link, e muito menos com prazo de 24 horas.",
      sinais: ["Ameaça e prazo curto.", "Link com endereço estranho.", "Número de celular comum se passando por órgão público."],
      fazer: "Se ficou na dúvida, digite você mesmo o endereço do site oficial do governo (gov.br) e consulte lá."
    },
    {
      canal: "Aviso dentro do app", contexto: "Apareceu no aplicativo da sua rede social, logo depois que você entrou na conta pelo computador da escola.",
      de: "Central de segurança do app",
      texto: "Novo login na sua conta: Windows, navegador Chrome. Foi você?",
      golpe: false,
      porque: "Pode confiar: o aviso apareceu dentro do próprio app, não por SMS ou e-mail com link, e bate com o que você acabou de fazer.",
      sinais: ["Veio dentro do app oficial.", "Não pede senha nem código.", "Combina com algo que você fez."],
      fazer: "Responda que foi você e lembre de sair da conta no computador da escola."
    },
    {
      canal: "WhatsApp", contexto: "Número desconhecido, sem foto.",
      de: "Suporte Técnico",
      texto: "Olá! Aqui é da equipe de segurança do WhatsApp. Detectamos acesso suspeito na sua conta. Para não perder o acesso, envie o código de 6 dígitos que acabamos de mandar por SMS.",
      golpe: true,
      porque: "É o roteiro clássico de clonagem de WhatsApp. O WhatsApp não manda mensagem pelo chat pedindo código.",
      sinais: ["Pede o código de verificação.", "Diz ser do suporte, falando por um número comum.", "Ameaça: \"para não perder o acesso\"."],
      fazer: "Não responda, bloqueie o número e ative a confirmação em duas etapas."
    }
  ];

  let atual = 0;
  let acertos = 0;

  function desenhar() {
    const m = MENSAGENS[atual];
    raiz.innerHTML = `
      <div class="quiz">
        <div class="quiz__tela">
          <p class="quiz__canal">${esc(m.canal)}</p>
          <p class="quiz__contexto">${esc(m.contexto)}</p>
          <div class="msg">
            <span class="msg__de">${esc(m.de)}</span>
            ${esc(m.texto)}
            ${m.link ? `<br><span class="msg__link">${esc(m.link)}</span>` : ""}
          </div>
        </div>
        <div class="quiz__lado">
          <p class="quiz__contador">Mensagem ${atual + 1} de ${MENSAGENS.length}</p>
          <p><strong>Essa mensagem é golpe?</strong></p>
          <div class="quiz__botoes">
            <button class="btn btn--primary" type="button" data-resp="sim">É golpe</button>
            <button class="btn btn--ghost" type="button" data-resp="nao">Pode confiar</button>
          </div>
          <div class="quiz__resposta" hidden></div>
        </div>
      </div>`;
    $$("[data-resp]", raiz).forEach(b => b.addEventListener("click", () => responder(b.dataset.resp === "sim")));
  }

  function responder(disseGolpe) {
    const m = MENSAGENS[atual];
    const acertou = disseGolpe === m.golpe;
    if (acertou) acertos++;
    $$("[data-resp]", raiz).forEach(b => {
      b.disabled = true;
      b.setAttribute("aria-pressed", String((b.dataset.resp === "sim") === disseGolpe));
    });
    const box = $(".quiz__resposta", raiz);
    const ultimo = atual === MENSAGENS.length - 1;
    box.className = "quiz__resposta " + (acertou ? "acertou" : "errou");
    box.innerHTML = `
      <h4 tabindex="-1">${acertou ? "Acertou." : "Não foi dessa vez."} ${m.golpe ? "É golpe." : "Não é golpe."}</h4>
      <p>${esc(m.porque)}</p>
      <p><strong>${m.golpe ? "Sinais de alerta" : "Por que dá para confiar"}</strong></p>
      <ul>${m.sinais.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <p><strong>O que fazer:</strong> ${esc(m.fazer)}</p>
      <button class="btn btn--primary" type="button" data-proxima>${ultimo ? "Ver meu placar" : "Próxima mensagem"}</button>`;
    box.hidden = false;
    $("h4", box).focus({ preventScroll: false });
    $("[data-proxima]", box).addEventListener("click", () => {
      if (ultimo) final();
      else { atual++; desenhar(); $("[data-resp]", raiz).focus(); }
    });
  }

  function final() {
    const golpes = MENSAGENS.filter(m => m.golpe).length;
    raiz.innerHTML = `
      <h4 tabindex="-1">Você acertou ${acertos} de ${MENSAGENS.length}.</h4>
      <p>${acertos === MENSAGENS.length ? "Nenhuma mensagem enganou você." : acertos >= 6 ? "Quase todas. Releia a explicação das que você errou." : "Vale repetir: a maioria dos golpes usa pressa, pedido de código ou de dinheiro, e link estranho."}
      Das ${MENSAGENS.length} mensagens, ${golpes} eram golpe.</p>
      <div class="aval__nav">
        <button class="btn btn--small" type="button" data-recomecar>Jogar de novo</button>
        <a class="btn btn--primary" href="#golpesList">Ver o guia de golpes</a>
      </div>`;
    $("h4", raiz).focus();
    $("[data-recomecar]", raiz).addEventListener("click", () => { atual = 0; acertos = 0; desenhar(); $("[data-resp]", raiz).focus(); });
  }

  desenhar();
})();

/* ---------- Dicas rápidas: compartilhar ----------
   Usa o compartilhamento do próprio aparelho ou copia o texto.
   Nada passa por servidor do site. */
(function compartilhar() {
  const site = /^https?:/.test(location.protocol) ? "\n" + location.href.split("#")[0] : "";
  $$("[data-compartilhar]").forEach(btn => {
    const item = btn.closest("[data-dica]");
    const aviso = $(".dicas__aviso", item);
    btn.addEventListener("click", async () => {
      const texto = item.dataset.dica + site;
      if (navigator.share) {
        try { await navigator.share({ text: texto }); return; } catch (e) { if (e && e.name === "AbortError") return; }
      }
      try {
        await navigator.clipboard.writeText(texto);
        aviso.textContent = "Texto copiado. É só colar no grupo.";
      } catch (e) {
        aviso.textContent = "Não deu para copiar automaticamente. Selecione o texto e copie.";
      }
      setTimeout(() => { aviso.textContent = ""; }, 4000);
    });
  });
})();

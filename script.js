/* =====================================================
   SeguroOnline - script.js
   ===================================================== */

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } }
};

/* ---------- Tema claro/escuro ---------- */
(function theme() {
  const root = document.documentElement;
  const btn = $("#themeToggle");
  const saved = store.get("so-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    store.set("so-theme", next);
  });
})();

/* ---------- Menu mobile ---------- */
(function menu() {
  const btn = $("#menuToggle");
  const nav = $("#menu");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
  $$("a", nav).forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  }));
})();

/* ---------- Link ativo no menu + revelar seções ---------- */
(function observers() {
  const links = $$(".nav a");
  const byId = {};
  links.forEach(a => { byId[a.getAttribute("href").slice(1)] = a; });

  if (!("IntersectionObserver" in window)) {
    $$(".reveal").forEach(el => el.classList.add("visible"));
    return;
  }

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); reveal.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$(".reveal").forEach(el => reveal.observe(el));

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

    if (pw.length >= 8) pontos++; else dicas.push("Use pelo menos 8 caracteres (o ideal é 12 ou mais).");
    if (pw.length >= 12) pontos++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) pontos++; else dicas.push("Misture letras maiúsculas e minúsculas.");
    if (/\d/.test(pw)) pontos++; else dicas.push("Inclua números.");
    if (/[^A-Za-z0-9]/.test(pw)) pontos++; else dicas.push("Inclua símbolos, como ! ? # %.");

    const lower = pw.toLowerCase();
    if (comuns.some(c => lower.includes(c))) { pontos = Math.min(pontos, 1); dicas.unshift("Evite sequências e senhas muito comuns."); }
    if (/(.)\1{2,}/.test(pw)) { pontos = Math.max(0, pontos - 1); dicas.push("Evite repetir o mesmo caractere várias vezes."); }

    return { pontos, dicas };
  }

  const niveis = [
    { txt: "Muito fraca", cor: "#d6455d", w: 15 },
    { txt: "Fraca", cor: "#e0861a", w: 35 },
    { txt: "Razoável", cor: "#d9b21c", w: 55 },
    { txt: "Boa", cor: "#5fb04a", w: 75 },
    { txt: "Forte", cor: "#1f9d55", w: 90 },
    { txt: "Muito forte", cor: "#12a594", w: 100 }
  ];

  input.addEventListener("input", () => {
    const r = avaliar(input.value);
    tips.innerHTML = "";
    if (!r) {
      bar.style.width = "0";
      label.textContent = "Digite algo para analisar.";
      return;
    }
    const n = niveis[Math.min(r.pontos, 5)];
    bar.style.width = n.w + "%";
    bar.style.background = n.cor;
    label.textContent = "Força: " + n.txt;
    r.dicas.forEach(d => { const li = document.createElement("li"); li.textContent = d; tips.appendChild(li); });
  });
})();

/* ---------- Abas (Android / iOS) ---------- */
(function tabs() {
  const botoes = $$(".tab");
  botoes.forEach(b => b.addEventListener("click", () => {
    botoes.forEach(x => { x.classList.remove("is-active"); x.setAttribute("aria-selected", "false"); });
    b.classList.add("is-active");
    b.setAttribute("aria-selected", "true");
    $$(".tabpanel").forEach(p => { p.classList.remove("is-active"); p.hidden = true; });
    const alvo = $("#tab-" + b.dataset.tab);
    alvo.hidden = false;
    alvo.classList.add("is-active");
  }));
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
  const atualizar = () => {
    let feitos = 0;
    lista.forEach(li => {
      const ok = $("input", li).checked;
      li.classList.toggle("done", ok);
      if (ok) feitos++;
    });
    if (feitos === lista.length) msg.textContent = "Todos os passos concluídos. Continue atento a movimentações estranhas nas suas contas nos próximos dias.";
    else if (feitos > 0) msg.textContent = feitos + " de " + lista.length + " passos concluídos.";
    else msg.textContent = "";
  };
  lista.forEach(li => $("input", li).addEventListener("change", atualizar));
})();

/* ---------- Checklist com progresso ---------- */
(function checklist() {
  const itens = $$("#checklist-items input");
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
    let nivel = "Vamos começar!";
    if (pct >= 90) nivel = "Excelente proteção!";
    else if (pct >= 60) nivel = "Bom caminho, falta pouco.";
    else if (pct >= 30) nivel = "Dá para melhorar bastante.";
    txt.textContent = marcados.length + " de " + itens.length + " hábitos • " + nivel;
    if (salvar) store.set(KEY, JSON.stringify(marcados.map(i => i.dataset.k)));
  }

  itens.forEach(i => i.addEventListener("change", () => atualizar(true)));
  $("#resetChecklist").addEventListener("click", () => { itens.forEach(i => { i.checked = false; }); atualizar(true); });
  atualizar(false);
})();

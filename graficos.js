/* =====================================================
   SeguroOnline - graficos.js
   Lê window.PESQUISA (dados/pesquisa.js, só agregados)
   e preenche números, grades da turma e gráficos.
   Nada aqui faz requisição de rede.
   ===================================================== */
(function () {
  "use strict";
  const D = window.PESQUISA;
  if (!D) return; // sem dados, o HTML mostra os valores de reserva

  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- utilidades ---------- */
  const get = (caminho) => caminho.split(".").reduce((o, k) => (o == null ? o : o[k]), D);
  const pergunta = (id) => D.perguntas.find(p => p.id === id);
  const fmtPct = (v, casas = 1) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas }) + "%";
  const lista = (attr) => (attr ? attr.split("|").map(s => s.trim()).filter(Boolean) : []);

  window.SO_DADOS = { D, get, pergunta, fmtPct };

  /* ---------- números no texto ----------
     <span data-dado="indicadores.afetados_golpe" data-formato="frac">22 de 24</span>
     formatos: n · pct · pct0 · frac · total
     Para uma opção de pergunta: data-dado="pergunta:senha_repetida:Sim, frequentemente" */
  function valorDe(ref) {
    if (ref.startsWith("pergunta:")) {
      const [, id, ...resto] = ref.split(":");
      const valor = resto.join(":");
      const p = pergunta(id);
      const o = p && p.opcoes.find(x => x.valor === valor);
      return o ? { n: o.n, total: p.n, pct: o.pct } : null;
    }
    if (ref.startsWith("cruzamento:")) {
      const [, id, ...resto] = ref.split(":");
      const valores = lista(resto.join(":"));
      const c = D.cruzamentos[id];
      if (!c) return null;
      if (!valores.length) return { n: c.base.n, total: D.meta.n, pct: Math.round(c.base.n / D.meta.n * 1000) / 10 };
      const n = c.opcoes.filter(o => valores.includes(o.valor)).reduce((s, o) => s + o.n, 0);
      return { n, total: c.base.n, pct: Math.round(n / c.base.n * 1000) / 10 };
    }
    return get(ref);
  }

  $$("[data-dado]").forEach(el => {
    const v = valorDe(el.dataset.dado);
    if (!v) return;
    const f = el.dataset.formato || "n";
    if (f === "n") el.textContent = v.n;
    else if (f === "pct") el.textContent = fmtPct(v.pct);
    else if (f === "pct0") el.textContent = fmtPct(Math.round(v.pct), 0);
    else if (f === "frac") el.textContent = v.n + " de " + v.total;
    else if (f === "total") el.textContent = v.total;
  });
  $$("[data-meta]").forEach(el => {
    const k = el.dataset.meta;
    if (k === "n") el.textContent = D.meta.n;
    else if (k === "pontos") el.textContent = fmtPct(D.meta.pontos_por_pessoa);
    else if (k === "periodo") {
      const d = (s) => new Date(s + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
      el.textContent = d(D.meta.coleta_inicio) + " a " + d(D.meta.coleta_fim);
    }
  });

  /* ---------- grade da turma ----------
     data-turma="indicador:afetados_golpe"            n destacados de N
     data-turma="pergunta:golpe_proximo"              um quadrado por resposta
     data-turma="cruzamento:senha_frequente_x_2fa"    só o grupo do cruzamento
     data-cores='{"valor": "risco", ...}'             classe por resposta (padrão: neutro)
     data-cor="risco"                                 cor do destaque no modo indicador */
  $$("[data-turma]").forEach(el => {
    const [tipo, id] = el.dataset.turma.split(":");
    let cores = {};
    try { cores = JSON.parse(el.dataset.cores || "{}"); } catch (e) { cores = {}; }
    const celulas = [];
    const descricao = [];

    if (tipo === "indicador") {
      const v = D.indicadores[id];
      if (!v) return;
      for (let i = 0; i < v.total; i++) celulas.push(i < v.n ? (el.dataset.cor || "risco") : "vazio");
    } else {
      const fonte = tipo === "pergunta" ? pergunta(id) : D.cruzamentos[id];
      if (!fonte) return;
      fonte.opcoes.forEach(o => {
        for (let i = 0; i < o.n; i++) celulas.push(cores[o.valor] || "neutro");
        if (o.n) descricao.push(o.rotulo + ": " + o.n);
      });
    }

    el.innerHTML = celulas.map(c => `<span class="c-${c}"></span>`).join("");
    el.setAttribute("role", "img");
    if (!el.hasAttribute("aria-label") && descricao.length) {
      el.setAttribute("aria-label", "Um quadrado por aluno. " + descricao.join("; ") + ".");
    }
  });

  /* ---------- gráficos de barras ----------
     <figure class="grafico" data-pergunta="senha_repetida"
             data-risco="Sim, frequentemente|Às vezes" data-protecao="..." data-foco="...">
       <h4>Título que diz a conclusão</h4>
       <figcaption>Resumo em texto (vale como texto alternativo)</figcaption>
     </figure> */
  $$(".grafico[data-pergunta]").forEach(fig => {
    const p = pergunta(fig.dataset.pergunta);
    if (!p) return;
    const risco = lista(fig.dataset.risco);
    const protecao = lista(fig.dataset.protecao);
    const foco = lista(fig.dataset.foco);
    const classe = (v) => risco.includes(v) ? "c-risco" : protecao.includes(v) ? "c-protecao" : foco.includes(v) ? "c-foco" : "";

    const sub = document.createElement("p");
    sub.className = "grafico__pergunta";
    sub.textContent = "Pergunta: " + p.pergunta + " (" + p.n + " respostas)";

    const ul = document.createElement("ul");
    ul.className = "barras";
    p.opcoes.forEach(o => {
      const li = document.createElement("li");
      li.className = "barra";
      li.innerHTML =
        `<span class="barra__rotulo"></span>` +
        `<span class="barra__trilho">` +
        `<span class="barra__fill ${classe(o.valor)}" style="width: calc((100% - 6.2rem) * ${o.pct / 100})" aria-hidden="true"></span>` +
        `<span class="barra__valor"><b>${fmtPct(o.pct)}</b> <span>(${o.n})</span></span>` +
        `</span>`;
      li.querySelector(".barra__rotulo").textContent = o.rotulo;
      ul.appendChild(li);
    });

    const h = fig.querySelector("h4");
    h.after(sub);
    sub.after(ul);
  });
})();

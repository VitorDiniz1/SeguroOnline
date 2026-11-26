#!/usr/bin/env node
/* =====================================================
   processar-pesquisa.mjs

   Lê as respostas brutas do formulário (CSV, separador ;)
   e gera SOMENTE dados agregados para o site:
     - dados/pesquisa.json  (para conferência e reuso)
     - dados/pesquisa.js    (o que o site carrega; funciona
                             até abrindo o index.html direto do disco)

   Uso:
     node scripts/processar-pesquisa.mjs
     node scripts/processar-pesquisa.mjs caminho/do/arquivo.csv

   Sem dependências. Node 18 ou mais novo.
   ===================================================== */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ENTRADA = resolve(RAIZ, process.argv[2] || "dados-brutos/respostas-pesquisa.csv");
const SAIDA_DIR = resolve(RAIZ, "dados");

/* ---------- Perguntas ----------
   coluna: texto exato do cabeçalho do CSV
   opcoes: ordem de exibição. Perguntas com escala (nunca → sempre)
   seguem a escala; as outras seguem a ordem que faz sentido ler.
   curto: rótulo usado nos gráficos. */
const PERGUNTAS = [
  {
    id: "idade", tema: "amostra",
    coluna: "Qual é sua faixa etária?",
    titulo: "Faixa etária",
    opcoes: [["17 anos", "17 anos"], ["18 anos", "18 anos"]]
  },
  {
    id: "senha_repetida", tema: "senhas",
    coluna: "Você utiliza a mesma senha em diferentes sites ou aplicativos?",
    titulo: "Usa a mesma senha em vários sites ou apps?",
    opcoes: [
      ["Sim, frequentemente", "Sim, com frequência"],
      ["Às vezes", "Às vezes"],
      ["Não, utilizo senhas diferentes", "Não, uso senhas diferentes"]
    ]
  },
  {
    id: "guarda_senhas", tema: "senhas",
    coluna: "Como você costuma guardar suas senhas?",
    titulo: "Como guarda as senhas?",
    opcoes: [
      ["Memorizo", "De cabeça"],
      ["Salvo em notas do celular ou computador", "Notas do celular ou PC"],
      ["Uso um gerenciador de senhas", "Gerenciador de senhas"],
      ["Anoto em papel", "Papel"]
    ]
  },
  {
    id: "dois_fatores", tema: "senhas",
    coluna: "Você utiliza verificação em duas etapas?",
    titulo: "Usa verificação em duas etapas?",
    opcoes: [
      ["Sim, na maioria das contas", "Na maioria das contas"],
      ["Sim, em algumas contas", "Em algumas contas"],
      ["Não utilizo", "Não uso"],
      ["Não sei o que é", "Não sei o que é"]
    ]
  },
  {
    id: "mensagens_suspeitas", tema: "golpes",
    coluna: "Você já recebeu mensagens suspeitas por SMS, WhatsApp ou e-mail?",
    titulo: "Já recebeu mensagem suspeita (SMS, WhatsApp, e-mail)?",
    opcoes: [
      ["Sim, várias vezes", "Várias vezes"],
      ["Sim, poucas vezes", "Poucas vezes"]
    ]
  },
  {
    id: "clicou_link", tema: "golpes",
    coluna: "Você já clicou em um link que depois pareceu suspeito?",
    titulo: "Já clicou em link que depois pareceu suspeito?",
    opcoes: [["Sim", "Sim"], ["Não tenho certeza", "Não tenho certeza"], ["Não", "Não"]]
  },
  {
    id: "golpe_proximo", tema: "golpes",
    coluna: "Você ou alguém próximo já sofreu um golpe pela internet?",
    titulo: "Você ou alguém próximo já sofreu golpe na internet?",
    opcoes: [
      ["Eu já sofri", "Eu já sofri"],
      ["Ambos", "Eu e alguém próximo"],
      ["Conheço alguém que sofreu", "Conheço alguém que sofreu"],
      ["Não", "Não"]
    ]
  },
  {
    id: "golpe_conhecido", tema: "golpes",
    coluna: "Qual tipo de golpe você mais conhece?",
    titulo: "Tipo de golpe que mais conhece",
    opcoes: [
      ["Conta de WhatsApp invadida ou clonada", "WhatsApp invadido ou clonado"],
      ["Golpe do Pix", "Golpe do Pix"],
      ["Loja virtual falsa", "Loja virtual falsa"],
      ["Falso suporte bancário", "Falso suporte do banco"]
    ]
  },
  {
    id: "perfil", tema: "privacidade",
    coluna: "Seu perfil principal nas redes sociais é público ou privado?",
    titulo: "Perfil principal nas redes",
    opcoes: [["Privado", "Privado"], ["Público", "Público"]]
  },
  {
    id: "localizacao", tema: "privacidade",
    coluna: "Você compartilha sua localização em tempo real nas redes sociais?",
    titulo: "Compartilha localização em tempo real?",
    opcoes: [["Frequentemente", "Com frequência"], ["Às vezes", "Às vezes"], ["Nunca", "Nunca"]]
  },
  {
    id: "permissoes_apps", tema: "permissoes",
    coluna: "Você verifica as permissões solicitadas pelos aplicativos?",
    titulo: "Confere as permissões que os apps pedem?",
    opcoes: [
      ["Sempre", "Sempre"],
      ["Às vezes", "Às vezes"],
      ["Nunca", "Nunca"],
      ["Não sei como verificar", "Não sei como conferir"]
    ]
  },
  {
    id: "lgpd", tema: "permissoes",
    coluna: "Você sabe o que é a LGPD?",
    titulo: "Sabe o que é a LGPD?",
    opcoes: [
      ["Sim, conheço seu objetivo", "Conheço o objetivo"],
      ["Já ouvi falar, mas não sei explicar", "Já ouvi, não sei explicar"],
      ["Nunca ouvi falar", "Nunca ouvi falar"]
    ]
  },
  {
    id: "permissoes_dados", tema: "permissoes",
    coluna: "Você costuma verificar as permissões de uso dos dados antes de aceitá-las?",
    titulo: "Lê como seus dados serão usados antes de aceitar?",
    opcoes: [["Sempre", "Sempre"], ["Às vezes", "Às vezes"], ["Nunca", "Nunca"]]
  },
  {
    id: "reacao_invasao", tema: "incidentes",
    coluna: "Você saberia o que fazer se uma conta sua fosse invadida?",
    titulo: "Saberia o que fazer se uma conta fosse invadida?",
    opcoes: [
      ["Sim", "Sim"],
      ["Tenho uma ideia, mas não tenho certeza", "Tenho uma ideia, sem certeza"],
      ["Não", "Não"]
    ]
  },
  {
    id: "quer_dicas", tema: "incidentes",
    coluna: "Você gostaria de receber dicas simples sobre proteção de dados e prevenção de golpes?",
    titulo: "Gostaria de receber dicas simples de proteção?",
    opcoes: [["Sim", "Sim"], ["Talvez", "Talvez"], ["Não", "Não"]]
  }
];

/* ---------- Leitura do CSV ---------- */
function lerCSV(caminho) {
  const texto = readFileSync(caminho, "utf8").replace(/^﻿/, "");
  const linhas = texto.split(/\r?\n/).filter(l => l.trim() !== "");
  const cab = linhas[0].split(";").map(s => s.trim());
  return linhas.slice(1).map((linha, i) => {
    const cel = linha.split(";").map(s => s.trim());
    if (cel.length !== cab.length) {
      throw new Error(`Linha ${i + 2}: ${cel.length} colunas, esperado ${cab.length}.`);
    }
    return Object.fromEntries(cab.map((c, j) => [c, cel[j]]));
  });
}

const linhas = lerCSV(ENTRADA);
const N = linhas.length;

// Converte cada linha para { idPergunta: resposta }
for (const p of PERGUNTAS) {
  if (!(p.coluna in linhas[0])) throw new Error(`Coluna não encontrada no CSV: "${p.coluna}"`);
}
const respostas = linhas.map(l => {
  const r = { data: l.data };
  for (const p of PERGUNTAS) r[p.id] = l[p.coluna];
  return r;
});

/* ---------- Funções de contagem ---------- */
const pct = (n, total) => (total === 0 ? 0 : Math.round((n / total) * 1000) / 10);

function distribuicao(lista, p) {
  const validas = p.opcoes.map(o => o[0]);
  const desconhecidas = [...new Set(lista.map(r => r[p.id]).filter(v => !validas.includes(v)))];
  if (desconhecidas.length) {
    console.warn(`Aviso: "${p.id}" tem respostas fora da lista conhecida: ${desconhecidas.join(" | ")}. Elas entram no fim do gráfico.`);
  }
  const todas = [...p.opcoes, ...desconhecidas.map(v => [v, v])];
  return todas.map(([valor, curto]) => {
    const n = lista.filter(r => r[p.id] === valor).length;
    return { valor, rotulo: curto, n, pct: pct(n, lista.length) };
  });
}

const P = Object.fromEntries(PERGUNTAS.map(p => [p.id, p]));
const conta = (lista, id, valores) => lista.filter(r => valores.includes(r[id])).length;
const indicador = (n, total = N) => ({ n, total, pct: pct(n, total) });

/* ---------- Perguntas agregadas ---------- */
const perguntas = PERGUNTAS.map(p => ({
  id: p.id,
  tema: p.tema,
  pergunta: p.coluna,
  titulo: p.titulo,
  n: N,
  opcoes: distribuicao(respostas, p)
}));

/* ---------- Indicadores derivados ---------- */
const AFETADO = ["Eu já sofri", "Conheço alguém que sofreu", "Ambos"];
const indicadores = {
  afetados_golpe: indicador(conta(respostas, "golpe_proximo", AFETADO)),
  sofreram_diretamente: indicador(conta(respostas, "golpe_proximo", ["Eu já sofri", "Ambos"])),
  reutilizam_senha: indicador(conta(respostas, "senha_repetida", ["Sim, frequentemente", "Às vezes"])),
  reutilizam_senha_frequente: indicador(conta(respostas, "senha_repetida", ["Sim, frequentemente"])),
  sem_gerenciador: indicador(N - conta(respostas, "guarda_senhas", ["Uso um gerenciador de senhas"])),
  sem_certeza_invasao: indicador(N - conta(respostas, "reacao_invasao", ["Sim"])),
  nao_sabem_invasao: indicador(conta(respostas, "reacao_invasao", ["Não"])),
  receberam_suspeitas: indicador(conta(respostas, "mensagens_suspeitas", ["Sim, várias vezes", "Sim, poucas vezes"])),
  receberam_varias: indicador(conta(respostas, "mensagens_suspeitas", ["Sim, várias vezes"])),
  clicaram_link: indicador(conta(respostas, "clicou_link", ["Sim"])),
  clicaram_ou_incertos: indicador(conta(respostas, "clicou_link", ["Sim", "Não tenho certeza"])),
  dois_fatores_maioria: indicador(conta(respostas, "dois_fatores", ["Sim, na maioria das contas"])),
  sem_dois_fatores: indicador(conta(respostas, "dois_fatores", ["Não utilizo", "Não sei o que é"])),
  nunca_permissoes_apps: indicador(conta(respostas, "permissoes_apps", ["Nunca"])),
  nunca_permissoes_dados: indicador(conta(respostas, "permissoes_dados", ["Nunca"])),
  lgpd_nunca_ouviu: indicador(conta(respostas, "lgpd", ["Nunca ouvi falar"])),
  lgpd_nao_sabe_explicar: indicador(conta(respostas, "lgpd", ["Nunca ouvi falar", "Já ouvi falar, mas não sei explicar"])),
  localizacao_compartilha: indicador(conta(respostas, "localizacao", ["Às vezes", "Frequentemente"])),
  perfil_publico: indicador(conta(respostas, "perfil", ["Público"])),
  querem_dicas: indicador(conta(respostas, "quer_dicas", ["Sim"]))
};

/* ---------- Cruzamentos ---------- */
function cruzar(chave, idBase, valoresBase, idAlvo) {
  const base = respostas.filter(r => valoresBase.includes(r[idBase]));
  return {
    id: chave,
    base: { pergunta: idBase, valores: valoresBase, n: base.length },
    alvo: idAlvo,
    opcoes: distribuicao(base, P[idAlvo])
  };
}
const cruzamentos = {
  senha_frequente_x_2fa: cruzar("senha_frequente_x_2fa", "senha_repetida", ["Sim, frequentemente"], "dois_fatores"),
  afetados_x_reacao: cruzar("afetados_x_reacao", "golpe_proximo", AFETADO, "reacao_invasao"),
  sabem_reagir_x_2fa: cruzar("sabem_reagir_x_2fa", "reacao_invasao", ["Sim"], "dois_fatores"),
  lgpd_x_permissoes_apps: cruzar("lgpd_x_permissoes_apps", "lgpd", ["Sim, conheço seu objetivo"], "permissoes_apps"),
  lgpd_x_permissoes_dados: cruzar("lgpd_x_permissoes_dados", "lgpd", ["Sim, conheço seu objetivo"], "permissoes_dados")
};

/* ---------- Metadados ---------- */
const datas = respostas.map(r => r.data).filter(Boolean).sort();
const resultado = {
  meta: {
    n: N,
    coleta_inicio: datas[0] || null,
    coleta_fim: datas[datas.length - 1] || null,
    publico: "Alunos do 3º ano do ensino médio, 17 e 18 anos",
    pontos_por_pessoa: pct(1, N),
    observacao: "Somente dados agregados. As respostas individuais não são publicadas."
  },
  perguntas,
  indicadores,
  cruzamentos
};

/* ---------- Conferência com os números de referência (n = 24) ---------- */
const REFERENCIA = {
  idade: [14, 10],
  senha_repetida: [13, 7, 4],
  guarda_senhas: [16, 4, 3, 1],
  dois_fatores: [7, 12, 4, 1],
  mensagens_suspeitas: [17, 7],
  clicou_link: [10, 2, 12],
  golpe_proximo: [3, 1, 18, 2],
  golpe_conhecido: [9, 8, 4, 3],
  perfil: [17, 7],
  localizacao: [1, 11, 12],
  permissoes_apps: [5, 11, 7, 1],
  lgpd: [13, 3, 8],
  permissoes_dados: [3, 14, 7],
  reacao_invasao: [5, 11, 8],
  quer_dicas: [19, 3, 2]
};
const REF_INDICADORES = {
  afetados_golpe: 22, sofreram_diretamente: 4, reutilizam_senha: 20,
  sem_gerenciador: 21, sem_certeza_invasao: 19, receberam_suspeitas: 24, clicaram_link: 10
};

function conferir() {
  const erros = [];
  for (const p of perguntas) {
    const esperado = REFERENCIA[p.id];
    const obtido = p.opcoes.map(o => o.n);
    if (JSON.stringify(esperado) !== JSON.stringify(obtido)) erros.push(`${p.id}: esperado ${esperado}, obtido ${obtido}`);
  }
  for (const [k, v] of Object.entries(REF_INDICADORES)) {
    if (indicadores[k].n !== v) erros.push(`${k}: esperado ${v}, obtido ${indicadores[k].n}`);
  }
  const c = cruzamentos;
  const n = (cz, valor) => cz.opcoes.find(o => o.valor === valor).n;
  const checks = [
    ["13 reutilizam senha com frequência", c.senha_frequente_x_2fa.base.n, 13],
    ["desses, 2 usam 2FA na maioria", n(c.senha_frequente_x_2fa, "Sim, na maioria das contas"), 2],
    ["desses, 4 não usam ou não sabem o que é 2FA", n(c.senha_frequente_x_2fa, "Não utilizo") + n(c.senha_frequente_x_2fa, "Não sei o que é"), 4],
    ["22 afetados", c.afetados_x_reacao.base.n, 22],
    ["dos afetados, 5 sabem reagir", n(c.afetados_x_reacao, "Sim"), 5],
    ["5 sabem reagir", c.sabem_reagir_x_2fa.base.n, 5],
    ["desses, 4 usam 2FA na maioria", n(c.sabem_reagir_x_2fa, "Sim, na maioria das contas"), 4],
    ["13 conhecem a LGPD", c.lgpd_x_permissoes_apps.base.n, 13],
    ["desses, 6 nunca conferem permissões dos apps", n(c.lgpd_x_permissoes_apps, "Nunca"), 6]
  ];
  for (const [nome, obtido, esperado] of checks) {
    if (obtido !== esperado) erros.push(`${nome}: esperado ${esperado}, obtido ${obtido}`);
  }
  return erros;
}

if (N === 24) {
  const erros = conferir();
  if (erros.length) {
    console.error("A conferência com os números de referência FALHOU:\n  " + erros.join("\n  "));
    process.exit(1);
  }
  console.log("Conferência com os números de referência: tudo bate (n = 24).");
} else {
  console.log(`n = ${N}. Os números de referência valem para as 24 respostas originais; conferência pulada.`);
}

/* ---------- Gravação ---------- */
mkdirSync(SAIDA_DIR, { recursive: true });
const json = JSON.stringify(resultado, null, 2);
writeFileSync(resolve(SAIDA_DIR, "pesquisa.json"), json + "\n", "utf8");
writeFileSync(
  resolve(SAIDA_DIR, "pesquisa.js"),
  "/* Gerado por scripts/processar-pesquisa.mjs. Não edite à mão. Só dados agregados. */\n" +
  "window.PESQUISA = " + json + ";\n",
  "utf8"
);

console.log(`Gerado: dados/pesquisa.json e dados/pesquisa.js (${N} respostas, ${datas[0]} a ${datas[datas.length - 1]}).`);
for (const p of perguntas) {
  console.log(`  ${p.titulo}: ` + p.opcoes.map(o => `${o.rotulo} ${o.n} (${o.pct.toString().replace(".", ",")}%)`).join(" · "));
}

# Plano: integrar a pesquisa de cibersegurança ao SeguroOnline

Branch: `feature/pesquisa-ciberseguranca` (criada a partir de `main`, commit `9f345ff`, que já guarda o estado anterior do site).

## (a) Inventário do que existe

Stack: HTML + CSS + JavaScript puro. Sem build, sem dependências, sem framework. Página única.

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Topo fixo com menu (Senhas, Golpes, Redes sociais, LGPD, Fui invadido, Checklist), botão de tema e menu mobile. Seções: Hero, Senhas (3 cards + teste de senha + dica), Golpes (acordeão com 5 golpes + sinais de mensagem suspeita), Redes sociais (3 cards + abas Android/iPhone de permissões), LGPD (direitos + antes de aceitar termos + ANPD), Fui invadido (6 passos marcáveis), Checklist (10 hábitos com progresso salvo no navegador), Rodapé. |
| `script.js` | Tema claro/escuro (salvo em localStorage), menu mobile, link ativo + animação de entrada das seções, medidor de senha local, abas, acordeão de um item por vez, passo a passo marcável, checklist com progresso. |
| `style.css` | Tokens em variáveis CSS (azul/roxo `#3b4fd8`, gradientes radiais no hero), cards com sombra e hover, chips, abas, acordeão, responsivo em 900px e 520px. |

O que já fala de cibersegurança: praticamente tudo. Nenhum rastreador, nenhum recurso externo além do link para gov.br/anpd. O teste de senha já roda só no navegador e avisa isso.

## (b) O que será mantido

- Toda a estrutura de seções e os textos de conteúdo (golpes, permissões Android/iOS, direitos da LGPD, passos de invasão, checklist de 10 hábitos).
- Todas as funcionalidades de `script.js` (tema, menu, abas, acordeão, passos, checklist salvo localmente, medidor de senha).
- O golpe "Promoção falsa", mesmo não tendo aparecido na pesquisa: continua útil, vai para o fim da lista.
- Rodapé e crédito do projeto de extensão.

## (c) O que será ajustado e por quê

| Item | Ajuste | Motivo |
|---|---|---|
| Hero | Troca do slogan "Proteja seus dados pessoais na internet" por um número real da pesquisa; os indicadores "5 temas / 10 hábitos" viram dados da pesquisa. | O prompt pede que o primeiro bloco mostre um dado real. "5 temas" e "10 hábitos" descrevem o site, não o problema. |
| Visual (`style.css`) | Nova paleta, fonte própria, fim dos gradientes radiais roxo/azul, cards sem hover "pulando", animação de entrada por seção removida. | Sinais de site genérico listados no prompt. Os tokens continuam em variáveis CSS, só com valores e nomes novos. |
| Ordem dos golpes | Reordenados pelo quanto a turma conhece (WhatsApp, Pix, loja falsa, falso suporte), "Promoção falsa" por último. | Pedido do prompt (guia ordenado pela pesquisa). |
| Seções de Senhas, Golpes, Redes, LGPD, Invadido | Cada uma ganha um bloco "o que a pesquisa mostrou" com o dado que justifica a seção, e conteúdo expandido. | Lógica "cada achado vira uma ação". Expandir em vez de duplicar. |
| "Fui invadido" | Os 6 passos gerais ficam; ganha abas por plataforma (WhatsApp, Instagram, e-mail, banco/Pix) e "onde pedir ajuda". | 79,2% não sabem com certeza reagir. |
| Menu | Inclui "A pesquisa" e "Compare-se". | Novas seções. |
| Animação `.reveal` | Removida. | Esconder seções até rolar é um padrão genérico e atrasa a leitura; o conteúdo aparece direto. |

## (d) O que será adicionado

1. `dados-brutos/respostas-pesquisa.csv` (fora do site publicado e do git público: `.gitignore`).
2. `scripts/processar-pesquisa.mjs` (Node, sem dependências): lê o CSV, gera `dados/pesquisa.json` e `dados/pesquisa.js` só com agregados. O `.js` existe para o site funcionar também abrindo o `index.html` direto do disco (o `fetch` de JSON não funciona em `file://`). O script confere os resultados contra os números de referência e falha se algo não bater.
3. `pesquisa.html`: a pesquisa completa. Problema, quem respondeu, Identificar → Levantar → Transformar, gráficos por tema (Senhas e acesso, Golpes e mensagens, Privacidade nas redes, Permissões e LGPD, Reação a incidentes), os 4 cruzamentos e metodologia/limitações.
4. No `index.html`:
   - Autoavaliação "Como você se compara à turma?".
   - Guia de verificação em duas etapas (WhatsApp, Instagram, Google, TikTok, iPhone).
   - Guia curto de frases-senha e gerenciadores gratuitos junto ao teste de senha.
   - Quiz "Isso é golpe?" com mensagens fictícias.
   - Sinais de alerta e "se cair" em cada golpe.
   - Checklist de privacidade nas redes.
   - LGPD em linguagem simples (o que é dado pessoal, exemplos) mantendo os direitos atuais.
   - Dicas rápidas compartilháveis (Web Share do próprio aparelho ou copiar texto; nada passa por servidor).
5. `checklist-imprimir.html`: checklist em uma página A4 para imprimir ou salvar em PDF.
6. `fontes/`: Atkinson Hyperlegible Next (OFL) servida pelo próprio site, para não chamar o Google Fonts.
7. `_config.yml` excluindo pastas internas caso o repositório seja publicado no GitHub Pages.
8. `RELATORIO-ALTERACOES.md`.

Privacidade: nenhuma ferramenta envia dados. Autoavaliação e quiz não salvam nada. O checklist continua salvando só no navegador, como já fazia, e isso está dito na tela.

## (e) Ordem de execução

1. Dados: CSV, script, JSON, conferência com a referência. Commit.
2. Base visual: fonte, tokens, estilos de gráfico. Commit.
3. `pesquisa.html` com gráficos e cruzamentos. Commit.
4. `index.html`: hero, seções expandidas, ferramentas novas. Commits por bloco.
5. Página de impressão.
6. Verificação: servidor local, Edge headless (desktop e celular), console, rede, teclado, contraste.
7. Revisão de acessibilidade e crítica de design; ajustes.
8. `RELATORIO-ALTERACOES.md`.

## Skills

Disponíveis e usadas: `frontend-design`, `dataviz`. Disponível mas não carregada: `design-system` (versão sem prefixo, voltada a tokens e slides); os tokens seguiram os critérios das duas anteriores. Não disponíveis nesta sessão: `design:ux-copy`, `humanizer`, `design:research-synthesis`, `design:accessibility-review`, `design:design-critique`. As etapas que dependeriam delas serão feitas manualmente, com os critérios do prompt.

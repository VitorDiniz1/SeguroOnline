# Relatório de alterações: pesquisa de cibersegurança no SeguroOnline

Branch: `feature/pesquisa-ciberseguranca`. O estado anterior do site está no commit `9f345ff` (`main`). Para comparar: `git diff main..feature/pesquisa-ciberseguranca`.

## O que foi adicionado

### Dados

| Arquivo | O que é |
|---|---|
| `dados-brutos/respostas-pesquisa.csv` | As 24 respostas, exatamente como vieram. **Fica só no computador**: está no `.gitignore`, não vai para o GitHub nem para o site publicado. |
| `scripts/processar-pesquisa.mjs` | Script Node (sem dependências) que lê o CSV, calcula contagens, percentuais, indicadores e cruzamentos, e confere tudo contra os números de referência. |
| `dados/pesquisa.json` | Só dados agregados, para conferência. |
| `dados/pesquisa.js` | O mesmo conteúdo como `window.PESQUISA = {...}`. É o que o site carrega, porque assim funciona até abrindo o `index.html` direto do disco (o `fetch` de JSON não funciona em `file://`). |
| `_config.yml` | Se o repositório for publicado pelo GitHub Pages, exclui `dados-brutos/`, `scripts/` e os arquivos de planejamento do site publicado. |

### Páginas e código

| Arquivo | O que é |
|---|---|
| `pesquisa.html` | A pesquisa completa: introdução com ficha técnica, processo Identificar → Levantar → Transformar, "O que a gente descobriu" (os 4 cruzamentos, cada um com grade de quadrados e link para a ação no site), 14 gráficos agrupados em 5 temas e a seção de metodologia e limitações. |
| `checklist-imprimir.html` | Checklist em uma folha A4 para imprimir ou salvar em PDF: os 10 hábitos, os passos de conta invadida e os sinais de golpe. Não pede cadastro. |
| `graficos.js` | Preenche no HTML todos os números marcados com `data-dado` ou `data-meta` a partir de `dados/pesquisa.js`, desenha as grades da turma (1 quadrado = 1 aluno) e os gráficos de barras. Todo número no HTML tem um valor de reserva igual ao dado, então a página continua correta mesmo sem JavaScript. |
| `fontes/` | Fonte Atkinson Hyperlegible Next (licença OFL, arquivo de licença junto), servida pelo próprio site. Usar o Google Fonts enviaria o IP de cada visitante ao Google, o que contradiz o que o site ensina. |

### Novas partes do `index.html`

Cada parte responde a um achado da pesquisa:

| Achado | O que foi adicionado | Onde |
|---|---|---|
| 22 de 24 afetados por golpe | O topo abre com esse número e a grade da turma | `#inicio` |
| Todos os achados | Lista "Do número à ação": cada dado com o link para a parte do site que responde a ele | logo após o topo |
| Comparação com a turma | Autoavaliação com 10 perguntas do formulário. No fim mostra quantos dos 24 responderam igual, marca pontos fortes e fracos e leva às seções certas. Nada é salvo nem enviado. | `#compare` |
| 20 repetem senha, 21 sem gerenciador | Guia de frase-senha e lista de gerenciadores gratuitos (Google, Apple, Bitwarden, KeePassXC) ao lado do teste de senha | `#senhas` |
| 5 sem 2FA, 12 só em algumas contas | Guia de ativação da verificação em duas etapas em abas: WhatsApp, Instagram, Google, TikTok e conta Apple | `#duas-etapas` |
| WhatsApp 9, Pix 8, loja 4, suporte 3 | Golpes reordenados por esse ranking; cada um ganhou "sinais de alerta" e "se aconteceu com você" | `#golpes` |
| 24 receberam mensagem suspeita, 10 clicaram | Quiz "Isso é golpe?" com 8 mensagens fictícias (5 golpes, 3 legítimas), explicação e placar | `#quiz` |
| 12 compartilham localização, 7 perfil público | Checklist de privacidade nas redes (não salvo) | `#privacidade` |
| 7 nunca conferem permissões | Dado da pesquisa e lista do que revisar nas abas Android/iPhone já existentes, mais dicas do Painel de privacidade e do acesso limitado a fotos | `#permissoes` |
| 8 nunca ouviram falar da LGPD | "A lei em linguagem simples": dado pessoal, dado sensível e o art. 14 (menores de 18) | `#lgpd` |
| 19 sem certeza de como reagir | Abas por app (WhatsApp, Instagram, e-mail, banco e Pix) e "Onde pedir ajuda" (banco, delegacia on-line, SaferNet, alguém de confiança) | `#invadido` |
| 19 querem dicas | 8 dicas curtas com botão "Compartilhar" (usa o compartilhamento do próprio celular ou copia o texto) | `#dicas` |

Cada seção do guia ganhou uma faixa com o dado que a justifica, uma grade em miniatura e um link para o gráfico correspondente em `pesquisa.html`.

## O que foi alterado e por quê

### `index.html`

| Antes | Depois | Por quê |
|---|---|---|
| Título da aba "Proteção de Dados Pessoais na Internet" e descrição genérica | Título e descrição citam a pesquisa | A pesquisa passou a ser o centro do site. |
| Topo com o slogan "Proteja seus dados pessoais na internet", a linha "Trabalho de extensão • UniLaSalle • Sistemas de Informação" e os indicadores "5 temas essenciais / 10 hábitos no checklist" | "22 de 24 alunos já foram afetados por golpe na internet", com a grade da turma e a data da coleta | O prompt pede que o primeiro bloco mostre um número real. "5 temas" e "10 hábitos" descreviam o site, não o problema. O crédito UniLaSalle/Sistemas de Informação continua no rodapé. |
| Botões "Fazer meu checklist" e "Minha conta foi invadida" | "Ver a pesquisa completa", "Comparar minhas respostas" e o link "Minha conta foi invadida" | "Minha conta foi invadida" é o caminho urgente e foi mantido. O checklist continua no menu. |
| Etiqueta colorida acima de cada título ("Senhas e contas", "Golpes digitais"…) | Removida | Repetia o menu e o título. É um dos padrões de site genérico listados no prompt. |
| Título "Sua senha é a chave da sua vida digital" | "Uma senha repetida abre várias portas" | O título antigo era slogan; o novo fala do comportamento que a pesquisa encontrou (20 de 24 repetem senha). |
| Título "Como reconhecer e evitar os golpes mais comuns" e texto de abertura | "Os golpes que a turma mais conhece" e explicação de que a ordem segue a pesquisa | A lista passou a ser ordenada pelos dados. |
| Ordem dos golpes: Pix, WhatsApp, falso suporte, loja falsa, promoção falsa | WhatsApp, Pix, loja falsa, falso suporte, promoção falsa | Ordem do ranking da pesquisa. "Promoção falsa" não estava no formulário e ficou no fim, com essa observação. |
| Golpes com "Como funciona" e "Como se proteger" | Mesmo texto, mais "Sinais de alerta" e "Se aconteceu com você" | Pedido do prompt. Em "Loja virtual falsa", o item "Preço bom demais costuma ser sinal de alerta" saiu de "Como se proteger" e foi para "Sinais de alerta", onde faz mais sentido. |
| Card "Ative a verificação em duas etapas" | Mesmo texto e link "Como ativar" | Leva ao guia novo. |
| "Dica de ouro: … Algo como quatro palavras aleatórias…" | "Dica de ouro" como título e "Quatro palavras aleatórias…" | Só deixa a frase mais direta. |
| Redes: "golpes personalizados" | "golpes sob medida" | Português mais natural. |
| "Fui invadido": "Siga os passos na ordem e marque os que você já fez." | Explica que os passos gerais vêm primeiro e depois o que muda em cada app; os 6 passos ganharam o subtítulo "Primeiros minutos" | Os 6 passos foram mantidos palavra por palavra; o texto só apresenta a parte nova. |
| Mensagens do checklist "Vamos começar!", "Excelente proteção!" e separador "•" | "Comece por um.", "Já é um começo.", "Você está bem protegido." e ponto final | Tom mais simples, sem exclamação de app. |
| Botão "Tema" | Mostra a ação: "Tema escuro" ou "Tema claro" | Fica claro o que o botão faz. |
| Botões com `aria-label` diferente do texto ("Abrir menu" no botão "Menu") | O nome acessível é o próprio texto visível | Critério WCAG 2.5.3: quem usa comando de voz fala o que vê. O botão de menu agora alterna "Menu"/"Fechar" e fecha com Esc. |
| Abas Android/iPhone com `role="tab"` sem ligação com os painéis | `aria-controls`, `aria-labelledby` e navegação por setas | Padrão ARIA de abas; o mesmo código serve para os três grupos de abas novos. |
| Rodapé | Mesmo texto, mais link para a pesquisa e um aviso de privacidade (sem cookies, rastreadores ou análise; o que fica salvo e onde) | O site pratica o que ensina e diz isso. |
| — | Favicon desenhado em SVG embutido no HTML | Evita a requisição `favicon.ico` que dava erro 404. |

### `style.css`

Os nomes de classe usados pelo HTML antigo foram mantidos; os valores mudaram.

- **Paleta:** saiu o azul-violeta `#3b4fd8` com gradientes radiais. Entrou o verde-lousa (ação e marca), um laranja-avermelhado para "resposta de risco", um verde para "hábito de proteção" e cinza para o resto. As cores de dados passaram no validador de daltonismo e contraste da skill `dataviz`, nos dois temas. Os textos ficam acima de 4,5:1.
- **Tema escuro:** fundo de lousa verde-escura em vez de azul-marinho.
- **Cards:** sem caixa, sombra e "pulo" ao passar o mouse; viraram blocos com uma régua no topo. Os chips de sinais de golpe perderam a borda tracejada.
- **Animação de entrada `.reveal`:** removida. Esconder cada seção até a rolagem é um efeito genérico e atrasava a leitura no celular.
- **Menu:** vira menu sanfona abaixo de 1080 px (antes 900 px), porque agora tem 8 itens.
- **Áreas de toque:** botões, abas e opções com pelo menos 44 a 48 px.
- **Tema sem piscar:** um script curto no `<head>` aplica o tema salvo antes de desenhar a página.

### `script.js`

- Todas as funções antigas continuam, com proteção para rodar também na `pesquisa.html`.
- A função de revelar seções foi retirada junto com a animação; o destaque do link ativo no menu continua.
- **Teste de senha:** a senha continua só no navegador. Frases-senha com 16 caracteres ou mais ganham um ponto e deixam de receber a dica de "misture maiúsculas", para combinar com o que o site recomenda. As cores da barra vêm dos tokens.
- **Novo:** autoavaliação, quiz e compartilhamento das dicas.

## O que foi mantido sem alteração

- Os textos dos três cards de Senhas e dos três de Redes sociais.
- O aviso do teste de senha e a lógica de pontuação (com o acréscimo da frase-senha descrito acima).
- "Como funciona" e "Como se proteger" de todos os golpes, inclusive "Promoção falsa".
- Os quatro sinais de mensagem suspeita e o parágrafo "Clicou em um link e depois desconfiou?".
- Os passos de permissões no Android e no iPhone.
- Título, texto e direitos da LGPD, "Antes de aceitar termos e permissões" e o aviso da ANPD.
- Os 6 passos de "Fui invadido" e a mensagem de progresso.
- Os 10 hábitos do checklist, o salvamento só no navegador e o botão "Limpar checklist".
- O texto do rodapé e o crédito do projeto.

## Como os dados foram tratados

1. A planilha original do formulário tinha **48 linhas**, porque as mesmas 24 respostas estavam copiadas em duas abas. O prompt já trouxe as **24 respostas únicas**, uma por linha; foi isso que entrou no CSV.
2. Nas duas cópias, a idade de 8 pessoas aparecia trocada entre 17 e 18 anos. O total ficou igual (14 com 17 anos, 10 com 18), mas a idade individual dessas 8 é incerta. Por isso **nenhuma resposta foi cruzada por idade**; a idade só descreve a amostra. Isso está escrito na metodologia do site.
3. O script confere automaticamente as 15 distribuições, os 7 indicadores derivados e os 4 cruzamentos contra os números de referência do prompt. **Tudo bateu.**
4. Dois pontos a saber:
   - O cruzamento "conhecer a LGPD não muda o comportamento" (6 de 13 nunca conferem) usa a pergunta **"Você verifica as permissões solicitadas pelos aplicativos?"**. Com a outra pergunta, "verificar as permissões de uso dos dados antes de aceitá-las", seriam 5 de 13. Os dois cruzamentos estão no JSON.
   - Na pergunta de mensagens suspeitas, ninguém respondeu "não". Como não sabemos se essa opção existia no formulário, o gráfico mostra só as duas opções que apareceram, sem inventar uma terceira com zero.
5. Os gráficos usam rótulos curtos (por exemplo "De cabeça" em vez de "Memorizo"). A autoavaliação usa o texto original do formulário, para a pessoa responder exatamente o que a turma respondeu.
6. O site publica só os totais. O CSV linha a linha não sai do computador.

## Como rodar o projeto

Não tem build nem instalação.

- **Mais simples:** abrir o `index.html` no navegador. Funciona direto do disco; nesse caso o navegador pode bloquear a fonte própria e usar a fonte do sistema.
- **Igual ao site publicado:** na pasta do projeto, rodar `python -m http.server 8000` e abrir `http://localhost:8000`.

## Como regenerar os dados se chegarem novas respostas

1. Exporte as respostas do formulário e confira se não há linhas duplicadas (foi o problema da planilha original).
2. Salve em `dados-brutos/respostas-pesquisa.csv` em UTF-8, separado por `;`, com os mesmos cabeçalhos e as colunas `id` e `data` na frente.
3. Rode `node scripts/processar-pesquisa.mjs` (Node 18 ou mais novo).
4. Pronto: `dados/pesquisa.json` e `dados/pesquisa.js` são regravados e todos os números do site mudam sozinhos.

O que observar:

- Com um número de respostas diferente de 24, a conferência com a referência é pulada (ela só vale para as 24 originais).
- Se aparecer uma alternativa nova, o script avisa e ela entra no fim do gráfico. Para dar ordem ou cor a ela, edite a lista `PERGUNTAS` no script e os atributos `data-risco` e `data-protecao` do gráfico em `pesquisa.html`.
- Algumas frases interpretam os números e **não** mudam sozinhas: "A maioria repete senha", "Metade compartilha a localização", "1 em cada 3 nunca ouviu falar da LGPD", "Metade da turma compartilha localização", "Todo mundo já recebeu mensagem suspeita", "A maioria mantém o perfil privado", "A maioria quer receber dicas", os títulos das quatro descobertas e as faixas de pontuação da autoavaliação. Releia essas frases depois de regenerar.

## Verificação feita

- **Script:** conferência com a referência aprovada.
- **Páginas:** `index.html`, `pesquisa.html` e `checklist-imprimir.html` abertas no Edge headless em 390 px (celular) e 1366 px (desktop), nos temas claro e escuro. Nas 12 combinações: nenhum erro no console, nenhuma rolagem horizontal e **nenhuma requisição fora do próprio site**.
- **Ferramentas:** teste de senha, autoavaliação inteira, quiz inteiro, abas pelo teclado, checklist, passos e menu foram clicados por script. Nenhuma requisição de rede além dos arquivos do site.
- **Acessibilidade (revisão manual):** contraste dos textos ≥ 4,5:1 nos dois temas; foco visível; link para pular ao conteúdo; abas com padrão ARIA; foco levado ao conteúdo novo no quiz e na autoavaliação; cada grade e gráfico tem descrição em texto; áreas de toque ≥ 44 px nos controles; `prefers-reduced-motion` respeitado.

## Skills usadas e limitações

**Usadas:** `frontend-design` (direção visual, tipografia, layout e revisão das screenshots) e `dataviz` (escolha do tipo de gráfico, rótulos diretos, título com a conclusão e o validador de paleta, rodado para os dois temas).

**Disponível, mas não carregada:** `design-system` (a versão sem prefixo é voltada a tokens e slides). Os tokens de cor, tipo e espaço foram organizados em variáveis CSS seguindo as duas skills acima.

**Não disponíveis nesta sessão:** `design:ux-copy`, `humanizer`, `design:research-synthesis`, `design:accessibility-review` e `design:design-critique`. Os textos foram revisados à mão contra a lista do prompt (sem travessões nem palavras como "essencial" ou "robusto", sem slogans). A acessibilidade e a crítica de design foram feitas com screenshots e testes automatizados, descritos acima.

**Limitações e o que vale conferir:**

- **Caminhos de menu dos apps.** Os caminhos (WhatsApp, Instagram, TikTok, Google, Apple) e os links oficiais (instagram.com/hacked, g.co/recover, account.live.com/acsr, faq.whatsapp.com, Registrato, SaferNet) foram escritos a partir de conhecimento geral e **não foram abertos durante o trabalho**. Os apps mudam os menus com frequência; o site avisa isso, mas vale alguém da equipe conferir num celular Android e num iPhone de verdade.
- **Sem aparelho real.** Os testes foram em navegador emulando celular, sem iPhone ou Android de verdade e sem leitor de tela real.
- **Compartilhar.** O botão "Compartilhar" não pôde ser testado por completo: o navegador headless não tem compartilhamento nativo nem libera a área de transferência. A mensagem alternativa ("selecione o texto e copie") apareceu como esperado.
- **Quadrados claros.** Os quadrados claros ("conhece alguém que sofreu") têm contraste baixo contra o fundo. A mesma informação está na legenda com números e na descrição para leitor de tela.
- **Nada publicado.** Nada foi enviado ao GitHub. A branch está só no seu computador.

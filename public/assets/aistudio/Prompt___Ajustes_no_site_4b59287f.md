# Prompt — Ajustes no site Vertex Web (vertexwebsite.com.br)

Copie e cole este prompt inteiro num agente de código / desenvolvedor, junto com o repositório do site.

## Contexto

Site: https://vertexwebsite.com.br/
Repositório: `Ualef/VERTEX-WEB`
Arquivos principais: `index.html`, `style.css`, `script.js`
Negócio: Vertex Web vende sites profissionais sob medida (landing pages e sites institucionais), com foco em gerar pedidos pelo WhatsApp.
WhatsApp atual: `556174012179` — (61) 7401-2179
Objetivo: aumentar pedidos/propostas, sem mudar a identidade visual do site.

Regras gerais:
- Não invente preços, prazos, garantias, números de clientes, depoimentos nem valores de mensalidade. Onde faltar um dado real, deixe um placeholder visível no formato `[PREENCHER: ...]` e liste no final o que precisa ser preenchido.
- Não remova seções existentes, não quebre o layout atual e não altere cores/fontes principais.
- Mantenha tudo funcionando em desktop (1920 px) e mobile (500 px), sem rolagem horizontal no conteúdo.
- Não envie nenhuma mensagem de WhatsApp, não submeta nenhum formulário real e não faça nenhum pagamento durante os testes.
- Ao final, entregue um checklist do que foi alterado e o que ficou pendente de dado real.

## 0. Mudança de layout pedida pelo dono do site — mover o botão "Ver projetos"

Esta é uma mudança obrigatória e separada das demais:

- Remova o botão `<a href="#portfolio" class="btn-micro-sparkle">Ver projetos</a>` da coluna esquerda do hero (`#inicio`, dentro de `.hero-actions`, ao lado do botão "Solicitar no WhatsApp").
- Coloque esse mesmo botão, com o mesmo texto, mesmo destino (`#portfolio`) e mesmo estilo visual, **diretamente abaixo do card "Primeira Impressão"** — ou seja, abaixo de `.macbook-showcase-card`, dentro de `.hero-right`, na seção `#inicio`, antes da faixa de 4 benefícios (`.hero-metrics-grid`).
- Não duplique o botão: ele deve existir em um só lugar.
- No desktop, ele fica abaixo do card do MacBook, alinhado ao centro da coluna da direita. No mobile, ele fica abaixo do card, com largura e toque confortáveis, sem cobrir nenhum texto.
- Não altere o botão principal "Solicitar no WhatsApp".

## 1. P0 — Alto impacto (fazer primeiro)

### 1.1 Âncora de preço
- Hoje não há nenhum valor no site. O FAQ diz apenas "sem preço engessado".
- Adicione uma seção ou bloco de preços logo após o portfólio (`#portfolio`) ou após o simulador (`#simulador`), com "a partir de R$ [PREENCHER]" ou 3 faixas: Essencial / Profissional / Premium.
- Cada faixa deve listar o que inclui (nº de páginas/seções, prazo, revisões, Link na Bio, suporte).
- O CTA de cada faixa deve ir para o WhatsApp com mensagem pré-preenchida indicando a faixa escolhida.
- Critério: um visitante entende em 10 segundos quanto custa, no mínimo, e o que está incluído.

### 1.2 Prazo e garantia
- Hoje não há prazo de entrega nem garantia em lugar nenhum do site.
- Adicione, no hero (microcopy ou faixa de benefícios) e na seção final (`#oferta-final`): "Entrega em até [PREENCHER] dias úteis", "[PREENCHER] rodadas de revisão inclusas" e uma garantia explícita, por exemplo "revisão/satisfação em 7 dias" — use apenas a garantia real da empresa, sem inventar.
- Adicione essas mesmas informações ao FAQ (ver 2.4).
- Critério: prazo, revisões e garantia estão visíveis antes do primeiro CTA de WhatsApp e repetidos no fechamento.

### 1.3 Corrigir o simulador (`#simulador`, `initSimulator()` em `script.js`)
Bug confirmado:
- Com os valores padrão (1.200 visitas, ticket R$ 450, conversão atual 1,2%, fechamento 25%), a página nasce exibindo **49 conversas/mês**, mas ao clicar em "Simular agora" o resultado correto é **46 conversas** (1.200 × 3,8% = 45,6, arredondado para 46 — a taxa otimizada é `max(conversão atual × 2,8; 3,8%)`).
- Mover o controle de visitas (ex.: para 3.100) não atualiza nada na tela até clicar em "Simular agora".
- Correção: (a) executar o cálculo na carga inicial da página, para o valor exibido já nascer correto; (b) recalcular em tempo real a cada `input`/`change` em qualquer controle (visitas, ticket, conversão atual, fechamento), sem esperar o clique; (c) manter o botão com o rótulo fixo "Simular agora" — ele não deve mudar para "Atualizado ✓".
- Teste: valores padrão = 46 conversas; 3.100 visitas, demais valores padrão = 118 conversas, +81 vs. atual 37, 30 clientes, R$ 13.500.

### 1.4 Prova social com números e verificação
- Adicione, na seção de depoimentos (`#depoimentos`), um bloco de números reais: "[PREENCHER] sites entregues", avaliação média e período — só com dados reais.
- Adicione data a cada depoimento e, quando houver, link para o site real do cliente.
- Inclua no portfólio os projetos reais citados como entregas (Instituto Atos de Amor e Projeto Moisés), se forem projetos da Vertex, com imagem, segmento e link ao vivo.
- Critério: nenhum número ou depoimento inventado; o que não tiver dado real fica como placeholder.

## 2. P1 — Impacto médio

### 2.1 Portfólio com link ao vivo (`#portfolio`, modal `#project-modal`)
- Em cada projeto (Bella Estética, Projeto Barbearia, Consultoria B2B) e em cada card da faixa de mini-cards, adicione o botão "Ver site no ar", que abre o site real do cliente em nova aba, além do botão atual "Ver projeto" (que abre o modal).
- Corrija a rolagem horizontal do modal no desktop.
- Remova ou ative os botões decorativos dentro do mockup de celular ("Agendar Reunião", "Cases B2B", "Nossa Abordagem"): se não tiverem função, não devem parecer clicáveis.
- Critério: todo botão visível faz alguma coisa; todo projeto tem link ao vivo ou placeholder `[PREENCHER: URL do site ao vivo]`.

### 2.2 Informar o valor da mensalidade Wix
- O FAQ diz que o bônus Link na Bio é "grátis", mas há "uma pequena mensalidade da plataforma Wix" para manter o domínio por 1 ou 3 anos, sem valor em lugar nenhum.
- Escreva o valor exato nas duas opções (1 ano e 3 anos) na seção da parceria/bônus (`#parceria-wix` / `#qualificacao`) e no FAQ.
- Se o valor variar, escreva a faixa e o que a define. Não use "pequena mensalidade" sem número.
- Critério: o visitante sabe o custo total (site + mensalidade) antes de pedir a proposta.

### 2.3 Urgência honesta
- Hoje não há nenhum motivo para decidir agora: o bônus LINKBIO é "exclusivo", mas sem prazo.
- Adicione um limite real: vagas por mês (`[PREENCHER] vagas em [mês]`) ou data-limite do bônus LINKBIO (`válido até [PREENCHER]`).
- Não crie contagem regressiva falsa nem "últimas vagas" sem dado real. Se não houver limite real, não invente urgência.

### 2.4 Segundo canal e dados da empresa
- Hoje o único contato é o WhatsApp, que aparece com o nome pessoal "Robert Ualef", e não há e-mail, CNPJ, horário de atendimento nem política de privacidade.
- Adicione no rodapé e na seção de contato: e-mail `[PREENCHER]`, CNPJ `[PREENCHER]`, horário de atendimento `[PREENCHER]`.
- Configure/apresente o WhatsApp como conta comercial da Vertex Web, e não como contato pessoal.
- Critério: uma empresa que avalia fornecedores B2B encontra dados formais no rodapé.

### 2.5 FAQ mais completo (`#faq`)
- Hoje são 5 perguntas e só uma resposta pode ficar aberta por vez.
- Permita mais de uma resposta aberta ao mesmo tempo.
- Adicione perguntas sobre: prazo de entrega, nº de revisões, formas de pagamento e parcelamento, o que acontece depois da entrega e suporte pós-entrega.
- Responda cada uma com dados reais ou placeholder `[PREENCHER]`.

## 3. P2 — Polimento

### 3.1 Raspadinha / bônus LINKBIO (`#qualificacao`)
- Com 17% raspado, o texto revelado fica parcialmente coberto pela camada cinza e sobreposto à instrução "Raspe aqui para liberar seu bônus".
- Corrija para o código só aparecer legível ao atingir o percentual de revelação, ou troque a interação por um botão "Copiar código" (já existe `#copy-coupon-btn` — garanta que ele copia `LINKBIO` e mostra confirmação).
- Remova o código do texto abaixo do cartão ("Envie o código LINKBIO ao pedir sua proposta") — ele anula a brincadeira. Troque por "Raspe para revelar seu código" ou equivalente.

### 3.2 Widget flutuante "Pré-seleção de assunto" (`#sctaQuickPreselect`)
- O widget some em algumas posições de rolagem (perto do rodapé) e, no mobile, cobre parte do conteúdo do portfólio.
- Corrija para comportamento previsível (sempre visível ou com regra clara de exibir/ocultar), adicione botão de fechar e garanta margem inferior de segurança nas seções para ele nunca cobrir botões ou textos.

### 3.3 Âncoras com compensação do header fixo
- Ao clicar em "Provas" (`#depoimentos`) ou "Portfólio" (`#portfolio`) no menu, o título da seção chega parcialmente escondido atrás do menu fixo.
- Adicione `scroll-margin-top` (ou equivalente) em todas as seções com âncora, compatível com a altura do header fixo em desktop e mobile.

### 3.4 Páginas de confiança
- Crie e linke no rodapé: Política de Privacidade e Termos de Uso (páginas simples, com os dados reais da empresa).
- Sem elas, o site perde credibilidade formal e não pode rodar anúncios com captura de dados com segurança.

## Entrega esperada

1. Alterações aplicadas em `index.html`, `style.css` e `script.js`, sem quebrar as seções existentes.
2. Lista de placeholders `[PREENCHER]` que ficaram no site, com o dado exato que o dono precisa informar.
3. Checklist de testes: desktop 1920 px e mobile 500 px, simulador (valores padrão e 3.100 visitas), portfólio/modal, raspadinha, FAQ, widget flutuante e âncoras do menu.

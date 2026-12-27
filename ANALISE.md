# Avaliação do desbloqueio social

Analisei o HTML e o JavaScript publicados em [all-in-one-websites.vercel.app](https://all-in-one-websites.vercel.app/) e executei o fluxo em uma cópia local isolada. As saídas para outras plataformas ficaram bloqueadas durante os testes. Não houve curtidas, repostagens, inscrições ou uso de contas reais.

## O que a página mede

**O desbloqueio depende do formato do endereço, de cliques e do relógio do navegador.** No fluxo analisado, o site não faz login no X ou no Telegram, não consulta a existência do post e não pede a uma API que confirme as interações. O botão final aponta para um endereço fixo.

| Tela | O que o visitante faz | O que efetivamente libera a próxima tela |
| --- | --- | --- |
| 1. Post | Cola um link do X ou Twitter | Um teste local reconhece o domínio, o caminho do post e um ID numérico. |
| 2. Perfil | Abre o perfil e recebe o pedido para seguir | Clique no botão da etapa e tempo suficiente desde o clique. |
| 3. Telegram | Abre o canal e recebe o pedido para entrar | Um novo clique e uma nova espera, independentes da etapa anterior. |
| 4. Curtida e repostagem | Abre uma publicação específica | Mais um clique e uma espera. Não há confirmação separada das duas ações. |
| 5. Acesso | Toca em Abrir | O destino é aberto em outra aba. A página não redireciona automaticamente. |

Na referência, o perfil é `@Extin_69`, o canal é `Extora Ai` e o post da quarta tela tem o identificador `2136798704686535067`. O endereço colado na primeira etapa pode pertencer a outra conta. Ele não define o perfil, o post promovido ou o destino. Os atalhos de perfil e canal no topo também não contam como cliques nas respectivas etapas.

## Por que aparecem dois tempos

O relógio começa quando o visitante aciona o botão da etapa. O código observa a perda de foco e a mudança de visibilidade da página. Ao voltar para uma página visível, verifica o tempo decorrido.

- **6 segundos** bastam quando a página detecta a saída e o retorno. O visitante ainda precisa pressionar Avançar.
- **8 segundos** bastam quando o visitante pressiona Avançar e o navegador não registrou um retorno válido. Isso cobre, por exemplo, uma nova aba que abriu em segundo plano.
- Os dois prazos partem do mesmo clique. Para as três etapas externas, a espera nominal soma **18 segundos** com retornos válidos ou **24 segundos** usando apenas o segundo prazo. O tempo de leitura, interação e navegação se soma à duração do percurso.

Na reprodução isolada do JavaScript original, o retorno com 5.999 ms ainda não concluiu a etapa. Com 6.000 ms, o retorno à etapa do Telegram foi aceito. Sem retorno válido, Avançar foi recusado em 7.999 ms e aceito em 8.000 ms. A nova implementação cobre os dois limites para todas as ações nos testes automatizados.

## Pontos fortes e limitações

O indicador de etapas dá uma previsão clara do trabalho restante. A tolerância de 8 segundos evita que a pessoa fique presa quando o navegador perde eventos ao alternar entre aplicativos. A implementação é leve e funciona em hospedagem estática.

A primeira etapa cria uma exigência que não muda o resultado no modo fixo. Alguém que cole um post pode esperar interagir com ele e se surpreender ao receber outro. Se a intenção é trabalhar com a publicação enviada, selecione **Post colado pelo visitante**. Para uma campanha de divulgação de um único post, mantenha **Post fixo** e explique qual post será aberto.

O progresso mede visitas presumidas. Uma pessoa pode cumprir o tempo sem seguir a conta. Uma pessoa que já a segue pode voltar antes do prazo e ter que esperar. Por isso, o total de desbloqueios não permite calcular seguidores, curtidas ou entradas efetivas. A página é adequada para orientar uma sequência de visitas. Não use esse resultado como prova de participação, pagamento ou direito de acesso a conteúdo privado.

O endereço final está presente no HTML enviado ao navegador. Se o conteúdo exigir autorização, a decisão de conceder acesso precisa ocorrer em um servidor com identidade e permissões adequadas. Antes de oferecer benefícios condicionados a engajamento, consulte as regras vigentes das plataformas.

## Diferenças na versão entregue

| Área | Implementação entregue |
| --- | --- |
| Configuração | Editor em português, com prévia e exportação de um único HTML sem o editor. O destino de demonstração é `https://example.com/`. |
| Publicação | É possível escolher o post fixo da campanha ou a publicação enviada pelo visitante. Trocar a publicação no segundo modo exige abrir o novo post. |
| Tempo | Os prazos vêm preenchidos com 6 e 8 segundos. A interface informa o tempo restante para avançar quando o retorno ainda não foi aceito. |
| Persistência | A referência grava dados também no fragmento da URL e no nome da janela. A cópia usa armazenamento local do navegador, sem inserir o post na URL da página. |
| Recarga | Na referência, a recarga da tela final mostrou a quarta tela com as quatro etapas já concluídas. A cópia restaura a tela final e pode recuperar uma espera pendente nas três ações. |
| Interface | Português inicial, inglês, espanhol, francês e hindi. O desenho preserva as colunas, o cartão, o fundo, os efeitos e a navegação. Os ícones das redes substituem as fotos de perfil nas etapas externas. |

## Verificação da cópia

Os testes locais cobrem o modo fixo, o modo com post do visitante, o botão de colar, os atrasos de retorno, o avanço sem troca de aba, a troca de idioma, os links de saída, a recarga e a exportação. O Chromium abriu por HTTP local o mesmo arquivo gerado em **Baixar site**. Os testes confirmam os endereços e a navegação da página. A disponibilidade dos perfis, da publicação, do canal e do destino deve ser verificada pelo responsável pela campanha.

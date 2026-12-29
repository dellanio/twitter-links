# Como o Linkdrop libera um link

O [Linkdrop](README.md), de [@dellanioz](https://x.com/dellanioz), apresenta três tarefas e uma tela de acesso. O fluxo foi inspirado na [página analisada](https://all-in-one-websites.vercel.app/). A implementação atual concentra as duas visitas externas no X.

## O papel do primeiro link

O campo aceita posts de `x.com` e `twitter.com`, inclusive os endereços móveis e links com parâmetros de compartilhamento. O navegador normaliza o endereço para o domínio do X e descarta os parâmetros. Um endereço de perfil sem o ID do post não passa pela validação.

No modo padrão, o post colado também é o que a pessoa abre para curtir e repostar. Se o visitante voltar e trocar o post depois de concluir as tarefas, a visita ao perfil continua válida e a interação com a nova publicação precisa ser repetida.

No modo fixo, a última tarefa usa o link definido pelo criador. A primeira etapa só verifica o formato. Nenhum dos modos confirma a existência da publicação ou quem é o autor.

## Tempo de espera

Cada clique no botão da tarefa inicia o relógio daquela visita. Os atalhos de perfil e autoria ficam fora da contagem. O navegador usa eventos de foco e visibilidade para reconhecer o retorno e calcula o tempo decorrido desde o clique.

| Evento | Comportamento com os tempos iniciais |
| --- | --- |
| Retorno antes de 6 segundos | A página mostra o tempo restante para continuar. |
| Retorno a partir de 6 segundos | A tarefa é marcada como concluída. |
| Sem retorno detectado | Após 8 segundos, o visitante pode concluir a tarefa com **Continuar**. |
| Novo clique na mesma tarefa pendente | A espera recomeça a partir do clique mais recente. |

Como são duas visitas, a espera mínima nominal soma 12 segundos com retornos válidos ou 16 segundos usando o prazo maior nas duas visitas. O visitante controla a navegação e abre o destino final quando quiser.

## Persistência e limites

A configuração e o progresso ficam no navegador. O progresso inclui o endereço normalizado, as tarefas concluídas, a etapa atual, o idioma e o horário de uma visita pendente. O navegador pode restaurar a espera ao recarregar a página. Quando o armazenamento está indisponível, a página ainda funciona durante a sessão aberta.

Os rascunhos da versão anterior conservam as configurações personalizadas compatíveis. A nova sequência reinicia o progresso antigo para evitar que uma visita conte para uma tarefa diferente.

A página mede tempo e cliques. Uma visita concluída não prova que a pessoa seguiu, curtiu ou repostou. O link final faz parte do arquivo distribuído. Para material privado, o serviço que entrega o conteúdo precisa decidir quem tem acesso.

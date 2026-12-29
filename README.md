# Linkdrop

Criado por [@dellanioz](https://x.com/dellanioz).

O Linkdrop cria uma página de três etapas para liberar um endereço depois de duas visitas ao X. O editor gera um único arquivo HTML com a ilustração, os ícones, a fonte e toda a lógica da página.

![Linkdrop no computador, com o perfil @dellanioz e as três tarefas antes do acesso](docs/previa.png)

[Ver no celular](docs/celular.png) · [Ver o configurador](docs/configurar.png) · [Entender a lógica](ANALISE.md)

## Como funciona

| Etapa | Ação do visitante | O que a página verifica |
| --- | --- | --- |
| 1. Post | Colar o endereço de uma publicação do X | O formato do link e o ID numérico |
| 2. Seguir | Abrir o perfil de [@dellanioz](https://x.com/dellanioz) ou o perfil configurado | O clique e o tempo desde a abertura |
| 3. Interagir | Abrir a publicação para curtir e repostar | Um novo clique e uma nova espera |

Depois das três etapas, **Acessar conteúdo** abre o endereço final em outra aba.

Por padrão, cada visita ao X exige **6 segundos** se a página detectar a saída e a volta à aba. Sem essa confirmação, **Continuar** fica disponível após **8 segundos**. O relógio começa no clique e os prazos não se somam.

> O Linkdrop não pede credenciais nem consulta a API do X. Não há confirmação de que a pessoa seguiu, curtiu ou repostou. O destino está no HTML, portanto use um link que possa ser público.

## Criar uma campanha

1. Na prévia, abra **Configurar** no topo da página. No celular, toque no ícone de ajustes.
2. Escolha o perfil do X e o idioma inicial. Estão disponíveis português, inglês, espanhol, francês e hindi.
3. Deixe **Post colado pelo visitante** para abrir a publicação da primeira etapa. Selecione **Post fixo** para enviar todos à mesma publicação.
4. Ajuste os prazos e substitua `https://example.com/` pelo seu destino.
5. Use **Salvar e testar**. Para gerar a página dos visitantes, volte ao editor e clique em **Baixar site**.

O perfil da campanha pode mudar. O crédito de criação continua apontando para [@dellanioz](https://x.com/dellanioz).

## Publicar

- **Página dos visitantes** — Hospede o `index.html` baixado pelo editor. Esse arquivo funciona sozinho e não exibe o botão de configuração.
- **Demonstração com editor** — Importe este repositório na Vercel. O [vercel.json](vercel.json) usa `npm run build` e publica `dist/`. O editor fica em `/configurar.html`.

O rascunho fica no navegador de quem edita. Para atualizar uma campanha já publicada, exporte o HTML novamente e substitua o arquivo hospedado. Os valores da demonstração ficam em [src/campaign.js](src/campaign.js).

## Executar localmente

Com Node.js 20 ou mais recente e Python 3 instalados, execute na raiz do repositório

```sh
npm ci
npm run build
npm start
```

Abra [a prévia](http://localhost:3000/) ou [o configurador](http://localhost:3000/configurar.html). Depois de alterar os arquivos em `src/`, rode `npm run build` novamente.

## Testar

Use `npm test` para validar as regras de navegação, os dois modos de publicação e os limites de tempo. Para os testes de interface, mantenha o servidor local em execução e rode em outro terminal

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

A suíte intercepta as saídas para o X e para o destino. Ela testa o download, a página exportada, a restauração do progresso e as quatro telas em cinco idiomas e nove larguras. Para usar outra porta, defina `LINKDROP_URL` com a URL da sua prévia local.

A fonte Archivo acompanha o projeto sob a [SIL Open Font License](assets/Archivo-OFL.txt).

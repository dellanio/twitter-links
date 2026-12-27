# Desbloqueio de link por etapas

Página estática em cinco telas, com perfil do X, canal do Telegram, post e link final configuráveis. A página conta o tempo de visita a partir de cada clique. Os visitantes seguem a conta, entram no canal e interagem com o post por conta própria.

![Tela inicial do desbloqueio com o campo para colar um link do X](docs/previa.png)

Por padrão, cada etapa externa é liberada quando a pessoa volta à página após 6 segundos ou usa **Avançar** após 8 segundos. A contagem começa no clique. O site não confirma seguidores, curtidas, repostagens ou inscrições.

## Configurar e publicar

1. Abra **Configurar** no canto superior esquerdo da prévia ou acesse `/configurar.html`.
2. Substitua o perfil do X, o nome e o link do canal do Telegram, o post e o destino final. Os dados iniciais mostram o perfil, o canal e o post da referência. O destino inicial é `https://example.com/`.
3. Use **Post fixo** para abrir a mesma publicação para todos ou **Post colado pelo visitante** para usar a da primeira tela.
4. Defina os tempos em segundos e o idioma inicial. O segundo prazo é contado desde o mesmo clique e deve ser igual ou maior que o primeiro.
5. Escolha **Salvar e testar** para percorrer o fluxo. O rascunho fica no navegador atual. Os botões sociais abrem páginas reais em outra aba.
6. Volte a **Configurar** e use **Baixar site**. Publique o `index.html` gerado na raiz de uma hospedagem estática. A fonte, os estilos, os ícones e os scripts estão incluídos. O arquivo baixado abre o fluxo do visitante sem o editor.

Para uma nova campanha, volte ao configurador, altere os dados, baixe outro arquivo e substitua o publicado. O rascunho salvo neste navegador não altera o site em produção. No modo local, o botão **Testar site** abre uma prévia em outra aba.

**Use destinos que possam ser públicos.** O link fica dentro do HTML baixado. Qualquer pessoa que tenha esse arquivo pode ler a configuração. A implementação não recolhe logins, senhas ou tokens. O navegador armazena localmente a etapa, o endereço normalizado do post, o idioma, as visitas concluídas e o horário do clique pendente. O botão Colar solicita a leitura da área de transferência apenas quando acionado. Se a permissão falhar, o campo aceita a colagem manual.

## Projeto

- `src/campaign.js` define os exemplos, a validação e a criação do arquivo exportado.
- `src/flow.js` define as transições entre as telas e os prazos.
- `src/page.*` contém a interface do visitante. As traduções ficam em `src/words.js`.
- `src/configurar.*` contém o editor em português.
- `build.mjs` empacota as páginas. A pasta `dist/` contém a prévia e o configurador. Para hospedar só a página dos visitantes, envie apenas o arquivo gerado por **Baixar site**.
- `assets/Archivo-OFL.txt` contém a licença da fonte Archivo. O texto também acompanha o HTML gerado.
- [Avaliação da lógica do produto](ANALISE.md)

## Desenvolvimento

Use Node.js 20 ou mais recente e Python 3. Na pasta do projeto, execute

```sh
npm ci
npm run build
npm start
```

Acesse [a prévia](http://localhost:3000/) ou [o editor](http://localhost:3000/configurar.html). Execute `npm run build` novamente depois de editar o código-fonte. O arquivo `vercel.json` prepara a versão com editor para a Vercel.

## Testes

Execute `npm test` para testar as regras e os limites de tempo. Para testar a interface, deixe o servidor ativo e, em outro terminal, execute os comandos abaixo. Se o Chromium já estiver instalado no sistema, a instalação do navegador pode ser omitida.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

O teste de navegador usa um contexto isolado, intercepta as saídas para sites externos e abre os bytes do arquivo exportado por HTTP local. Ele percorre as cinco telas em cinco idiomas, em nove larguras de 320 a 1440 pixels.

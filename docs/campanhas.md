# Campanhas permanentes do Linkdrop

Uma instalação atende a vários endereços. O GrokBot usa uma API autenticada para criar, consultar, editar, pausar e reativar campanhas. O slug é único e não muda. Não há exclusão, expiração, painel adicional ou publicação automática no X.

## Instalação

1. Aplique os arquivos SQL de `supabase/migrations` em ordem, apenas uma vez por banco. A segunda migração adiciona os contadores e a função de incremento atômico. Use um projeto dedicado e mantenha o acesso público às tabelas bloqueado.
2. Configure na Vercel `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `LINKDROP_PUBLIC_URL` (origem HTTPS), `LINKDROP_BOT_TOKEN` e `CRON_SECRET`. Use dois segredos independentes, aleatórios, de pelo menos 32 caracteres. Não exponha credenciais no frontend. Após alterações no ambiente, faça novo deploy.
3. A Vercel serve os arquivos de `production/` e as funções de `api/`. A raiz redireciona ao perfil do X. A prévia e o editor em `dist/` são locais. O cron chama `GET /api/keepalive` diariamente às 12h UTC com o segredo do cron. Ele lê duas vezes a tabela de campanhas e uma vez a de estatísticas. Confira HTTP 204 nos logs. Isso não garante a disponibilidade do provedor.

## Operação

O cliente `tools/linkdrop.ps1` aceita a variável protegida `LINKDROP_BOT_TOKEN` ou a credencial local do Windows. A API sob `/api/admin/campaigns` usa autenticação Bearer. GET lista com `limit` e `cursor`. POST exige `Idempotency-Key` UUID e um destino HTTPS no campo `destination`. GET e PATCH em `/api/admin/campaigns/{slug}` consultam e editam a campanha. Para pausar, envie `{"active":false}`.

Todas as representações da campanha incluem `stats`, inclusive em `items`. Consulte com `./tools/linkdrop.ps1 stats -Slug exemplo`.

```json
{ "stats": { "visits": 100, "unlocks": 32 } }
```

Cada carregamento visível envia no máximo uma visita e uma chegada ao botão final, mesmo se a pessoa voltar etapas. Recarregar inicia uma nova visita. As contagens são aproximadas, sem deduplicação de pessoas ou comprovação de cliques. O navegador envia somente slug e tipo de evento. A aplicação guarda apenas totais por slug. Verificações HTTP sem JavaScript e prévias conhecidas não contam. Eventos podem ser bloqueados, simulados ou perdidos. Em falha de leitura, `stats` é `null`. A página independe da gravação de eventos.

## Verificação local

Execute `npm ci`, `npm run build`, `npm test` e `python tests/metrics.py` com Playwright. Para `node tests/local-api.mjs`, use exclusivamente PostgREST descartável na porta 38172 do loopback, com as duas migrações aplicadas e papel local de teste service_role. O teste grava campanhas fictícias. Nunca exponha essa instância à rede.

Usar somente destinos compartilháveis. A página contém o destino e não autentica ações no X. Pausar impede novas consultas, sem revogar cópias ou acessos ao destino já obtidos.

# lumen-api

Backend mínimo do LUMEN (MVP1): proxy seguro da API da Anthropic. Uma única rota, sem banco de dados.

## Rodar

```bash
npm install
cp .env.example .env.local   # preencha ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

Deploy: Vercel, com `ANTHROPIC_API_KEY` em Project Settings → Environment Variables.

## Contrato

`POST /api/analisar` — recebe questionário + medições + foto (base64, JPEG/PNG ≤ 2 MB) e devolve `{ "analise": "DIAGNÓSTICO\n…\nPLANO DE LUZ\n…\nLISTA DE COMPRAS\n…\nCUIDADO\n…" }`.

Erros (sempre `{ "erro": "mensagem em português" }`):

- `400` payload inválido ou foto grande demais
- `429` rate limit (10 requisições/hora por IP, em memória)
- `502` falha na chamada à Anthropic

## Código

- `app/api/analisar/route.ts` — rota (IP, rate limit, validação, resposta)
- `src/lib/validacao.ts` — validação manual do payload
- `src/lib/rateLimit.ts` — janela deslizante de 1h em memória
- `src/lib/anthropic.ts` — prompt de lighting designer brasileiro + chamada `claude-sonnet-4-6` com imagem

# LUMEN — MVP1

App nativo Android (Expo/React Native) de diagnóstico de iluminação residencial com IA, com backend mínimo em Next.js como proxy seguro da API da Anthropic.

O usuário responde um questionário sobre o ambiente, mede a luz real com o sensor do celular, tira uma foto guiada e recebe: diagnóstico, plano de luz em camadas, lista de compras e simulação antes/depois. Pode recriar as sugestões em outro estilo.

Diferencial: iluminância alvo ajustada pela **idade dos usuários** (NBR ISO/CIE 8995-1) e leitura de **lux real** pelo sensor do Android.

## Estrutura

```
iluminacao-app/
├── lumen-app/    # App Expo (SDK 57, expo-router, TypeScript)
│   ├── app/      # Telas do wizard: index (E1), medicao (E2), foto (E3), resultado (E4+E5)
│   └── src/      # components/, lib/ (calculoLux, analisePixels, api, wizard), theme.ts
└── lumen-api/    # Backend Next.js (App Router) — POST /api/analisar
```

## Arquitetura

```
[App Expo/RN]  --HTTPS-->  [Next.js /api/analisar]  --->  [Anthropic API]
                               (chave só no servidor)
```

Sem banco de dados, sem login, sem histórico — decisões registradas do MVP1.

## Como rodar

### 1. Backend (`lumen-api`)

```bash
cd lumen-api
npm install
cp .env.example .env.local   # e preencha ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

Teste rápido via curl (espere 400 sem payload, 200 com payload válido):

```bash
curl -X POST http://localhost:3000/api/analisar \
  -H 'Content-Type: application/json' \
  -d '{"ambiente":"Home office","permanencia":"3–6h/dia","usos":["trabalho/estudo"],
       "idades":["40–54"],"luxAlvo":600,"luxMedido":320,
       "fotoBase64":"<jpeg em base64>","fotoMediaType":"image/jpeg"}'
```

Deploy: Vercel, com `ANTHROPIC_API_KEY` em Environment Variables.

Proteções: rate limit em memória por IP (10 req/hora → 429) e limite de payload (foto ≤ 2 MB → 400). Erros sempre no formato `{ "erro": "mensagem em português" }`.

### 2. App (`lumen-app`)

```bash
cd lumen-app
npm install
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000 npx expo start
```

Abra no **Expo Go** (Android). `SEU_IP_LOCAL` é o IP da máquina que roda o `lumen-api` na mesma rede Wi-Fi (ex.: `http://192.168.0.10:3000`) — `localhost` não funciona a partir do celular. Em produção, aponte para a URL do deploy na Vercel.

## Fluxo (wizard E1–E5)

1. **E1 Questionário** — ambiente, permanência, usos e idades; o alvo em lux é ajustado pela faixa etária mais exigente (`luxAlvo = luxBase × max(fatores)`).
2. **E2 Medição** — lux em tempo real (média móvel ~1s); sem sensor (ex.: iOS), o app avisa e segue só com a foto.
3. **E3 Foto guiada** — checklist de enquadramento, câmera, compressão (lado maior 1280 px, ≤ 2 MB) e análise local de pixels (cor predominante, brilho, tendência de cor).
4. **E4 Análise** — IA responde em 4 seções: DIAGNÓSTICO, PLANO DE LUZ, LISTA DE COMPRAS, CUIDADO. Erros mostram "Tentar de novo" sem perder o estado.
5. **E5 Simulação** — antes/depois por filtro de cor (prévia conceitual), sliders de temperatura (2700–6500K) e intensidade, recriação por estilo e "Nova análise".

## Critério de pronto

CDU-01 a CDU-05 passando em aparelho Android real via Expo Go:

- **CDU-01** fluxo completo sem erro em rede 4G
- **CDU-02** aparelho sem sensor de luz segue só com a foto
- **CDU-03** recriar por estilo preserva questionário e medições
- **CDU-04** falha de rede/IA → mensagem amigável + tentar de novo sem perder foto/respostas
- **CDU-05** 11ª requisição do mesmo IP na hora → 429; chave nunca aparece no bundle do app

---

Projeto de Rafael Rodrigues de Assis.

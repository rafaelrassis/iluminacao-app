# lumen-app

App Expo do LUMEN (MVP1). Wizard de diagnóstico de iluminação em 5 etapas.

## Rodar em desenvolvimento

```bash
npm install
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000 npx expo start
```

Abra no Expo Go (Android). `EXPO_PUBLIC_API_URL` deve apontar para o `lumen-api` acessível pelo celular (IP da máquina na mesma rede, ou URL do deploy na Vercel).

## Mapa do código

- `app/_layout.tsx` — Stack do expo-router + `WizardProvider` (estado compartilhado)
- `app/index.tsx` — E1 questionário (alvo ajustado por idade)
- `app/medicao.tsx` — E2 medição com `expo-sensors` LightSensor (fallback sem sensor)
- `app/foto.tsx` — E3 câmera, compressão e análise local de pixels
- `app/resultado.tsx` — E4 análise via API + E5 simulação e recriação por estilo
- `src/lib/calculoLux.ts` — tabelas da norma e cálculo do alvo
- `src/lib/analisePixels.ts` — compressão (≤2 MB / 1280 px) e média de cor/brilho via jpeg-js
- `src/lib/api.ts` — cliente do `POST /api/analisar` com timeout e erros em português
- `src/theme.ts` — tokens (grafite `#1C1A17`, âmbar `#FFB84D`, azul-frio `#BFD7EA`)

## Observações

- O sensor de lux só existe no Android; no iOS o app segue apenas com a foto (previsto na spec).
- A simulação antes/depois é um filtro de cor — sempre exibida com o rótulo de prévia conceitual.
- A chave da Anthropic nunca entra no app; toda chamada de IA passa pelo `lumen-api`.

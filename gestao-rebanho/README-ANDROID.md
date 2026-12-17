# APK Android (Capacitor)

O app Android é gerado a partir do frontend estático (`frontend/`) empacotado com [Capacitor](https://capacitorjs.com/).

## Requisitos

- Node.js 22 ou superior
- JDK 21
- Android SDK com `platforms;android-36` e `build-tools;36.0.0`

## Gerar o APK

```powershell
npm install
npm run android:sync        # gera dist-web/ e sincroniza com o projeto android/
cd android
./gradlew assembleDebug
```

O APK de debug é gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

## Como funciona

- `scripts/build-web.mjs` copia `frontend/` para `dist-web/` e empacota `frontend/ts/*.ts` em `dist-web/js/*.js`
  com esbuild, incluindo os módulos de `src/` (entidades, casos de uso, controladores e repositórios IndexedDB).
- `capacitor.config.json` aponta `webDir` para `dist-web/`.
- O projeto nativo fica em `android/` e usa o applicationId `com.lida.simples`.

## Funcionamento offline

O APK funciona sem backend, sem internet e sem serviços pagos. A função `requisitar` em
`frontend/ts/api.ts` mantém as mesmas URLs, métodos e formatos de resposta da API, mas processa
tudo localmente com casos de uso de `src/application` e repositórios IndexedDB
(`src/infrastructure/indexeddb/`).

- Os dados (propriedades, animais, pesagens, manejos, produtos sanitários, alimentos, consumos e
  controles de carência) ficam no IndexedDB do WebView do aparelho e persistem ao fechar e reabrir o app.
- As regras da API são reproduzidas localmente: validações e mensagens de erro, conflito de
  identificação de animal, cálculo de variação de peso, histórico do animal, carência, baixa de
  estoque, bloqueio de registros para animal inativo e bloqueio de exclusão de propriedade com vínculos.
- Escritas em várias tabelas (manejo + carência, morte, consumo + baixa de estoque) usam uma única
  transação IndexedDB.
- O servidor Express com PostgreSQL continua disponível apenas para desenvolvimento (`npm start`).

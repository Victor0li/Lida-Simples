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

- `scripts/build-web.mjs` copia `frontend/` para `dist-web/` e converte `frontend/ts/*.ts` em `dist-web/js/*.js`
  (mesmo comportamento do servidor Express, que remove os tipos em runtime).
- `capacitor.config.json` aponta `webDir` para `dist-web/`.
- O projeto nativo fica em `android/` e usa o applicationId `com.lida.simples`.

## Limitação importante

O frontend consome a API em `/api` (Express + PostgreSQL). Dentro do APK não há backend embutido,
então as telas abrem, mas os dados só carregam se a API estiver acessível pela rede do aparelho.
Para uso offline seria necessário publicar a API ou trocar a camada `frontend/ts/api.ts` por armazenamento local.

# Conectar el login

La app usa Firebase Authentication para entrar con Google o con un código por SMS. Falta conectarla a un proyecto de Firebase tuyo.

## 1. Crear el proyecto

1. Entra a https://console.firebase.google.com y crea un proyecto.
2. Agrega una app web. Firebase te muestra un bloque `firebaseConfig`.
3. Copia `.env.example` como `.env.local` y pega ahí `apiKey`, `authDomain`, `projectId` y `appId`.

`.env.local` no se sube a GitHub.

## 2. Activar Google

En Authentication, método de acceso, activa Google. Con esto ya puedes entrar desde `npm run dev`.

## 3. Activar teléfono

1. En el mismo lugar, activa Teléfono.
2. En Configuración, política de regiones para SMS, permite México. En proyectos nuevos no se permite ninguna región.
3. Para mandar SMS reales, el proyecto necesita el plan Blaze, que pide una tarjeta. Revisa el precio vigente en https://cloud.google.com/identity-platform/pricing
4. Permite solo los países que uses y pon una alerta de presupuesto. Hay bots que piden códigos para generar cobros.

Firebase no acepta `localhost` para enviar SMS reales. En tu PC usa números de prueba (se agregan en el método Teléfono, con un código fijo y sin costo). Los SMS reales funcionarán cuando la app esté publicada en un dominio autorizado.

## Probar sin proyecto

El emulador de Firebase simula cuentas en tu PC. En una terminal:

```
npx firebase-tools emulators:start --only auth --project demo-ethereum
```

En `.env.local` deja `VITE_AUTH_EMULATOR=http://127.0.0.1:9099` y corre `npm run dev`. Los códigos SMS aparecen en la terminal del emulador.

## Qué se guarda y dónde

Firebase guarda la cuenta: nombre y correo de Google, o el teléfono. El avance sigue en el navegador, separado por cuenta: si entras desde otra computadora, empieza vacío. Sincronizarlo es el siguiente paso.

Google y teléfono crean cuentas distintas aunque sean de la misma persona.

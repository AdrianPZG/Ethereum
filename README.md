# Ethereum

App para aprender inglés hablando. Un tutor te habla, tú respondes en voz alta, y la app te corrige. La gramática aparece cuando la necesitas: al corregir algo que acabas de decir.

## Usarla

```
npm install
npm run dev
```

Se abre en el navegador. Usa Chrome o Edge, porque Firefox no trae reconocimiento de voz. La primera vez te pedirá permiso para el micrófono.

```
npm test         pruebas automáticas
npm run build    revisa los tipos y genera la versión final en dist
```

## Qué hace hoy

1. Pregunta para qué quieres el inglés y ordena las conversaciones según eso.
2. Te ubica de A0 (desde cero) a C1 con una prueba que se adapta a tus respuestas.
3. En cada sesión repites tres frases y luego las usas en una conversación.
4. Distingue entre "no se entendió" y "se entendió, pero sonó distinto".
5. Corrige errores comunes de quienes hablamos español, explica por qué y te pide decirlo bien.
6. Lleva tu racha, tu tiempo de voz y lo que más te cuesta.

## Dónde está cada cosa

| Archivo | Qué resuelve |
| --- | --- |
| `src/lib/speech.ts` | Hablar y escuchar. Es lo único que toca el motor de voz |
| `src/lib/match.ts` | Comparar lo que dijiste con lo esperado, palabra por palabra |
| `src/lib/correct.ts` | Reglas de corrección, cada una con su explicación |
| `src/lib/placement.ts` | Prueba de nivel adaptativa |
| `src/lib/auth.ts` | Cuentas: Google y teléfono. Cómo conectarlo: [docs/login.md](docs/login.md) |
| `src/lib/store.ts` | Lo que se guarda, incluido el registro de cada intento |
| `src/three/` | Escenas 3D con three.js: entrada (`voiceScene`), tutores (`orbScene`) y estelas de luz (`ribbons`) |
| `src/data/scenarios.ts` | Conversaciones. Para agregar una, copia otra y cambia los textos |
| `src/data/greetings.ts` | Saludos de la entrada. Para agregar un idioma basta una línea |
| `src/data/placement.ts` | Preguntas de la prueba de nivel |

El plan y las decisiones están en [docs/plan.md](docs/plan.md).

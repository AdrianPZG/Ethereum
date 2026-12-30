# Plan de Ethereum

## La idea

Hablar es el centro. Todo lo demás (vocabulario, gramática, juegos) sirve para que la siguiente conversación salga mejor. Si una función no ayuda a hablar, entender o corregirse, puede esperar.

## Decisiones y sus porqués

**Dos juicios separados: ¿se entendió? y ¿cómo sonó?** Un reconocedor que oye "ship" cuando dijiste "sheep" no prueba que hayas fallado. La app compara los sonidos y las opciones alternativas del reconocedor, y solo te detiene cuando de verdad no se entiende.

**Reglas antes que IA para corregir.** Las reglas responden al instante, funcionan igual siempre y explican el porqué. Su límite es que solo ven los errores que conocen. La etapa 2 suma un modelo de lenguaje para lo demás.

**Prueba de nivel con estadística.** Usa Teoría de Respuesta al Ítem: estima tu habilidad con Bayes y elige la siguiente pregunta según esa estimación. Las dificultades son supuestos míos por nivel; hay que calibrarlas con respuestas reales.

**Registrar desde el primer día.** Cada palabra dicha y cada error se guarda con el mismo formato. Sin esos datos no habría nada con qué entrenar después.

**Todo está hecho de esferas.** Los saludos de la entrada, los tutores, la racha y los iconos son el mismo material. Así la app se reconoce sin necesitar mascotas ni dibujos.

**El 3D explica la app.** En la entrada, un saludo se vuelve onda de sonido y se rearma en otro idioma. Los tutores no tienen cara: vibran al hablar y se recogen cuando te escuchan. Si una animación no ayuda a entender qué pasa, sobra.

**Dos ambientes.** Morado casi negro de noche y lila claro de día, según el sistema. Los colores viven al inicio de `src/styles.css`.

**Que corra en cualquier laptop.** El movimiento se calcula en la tarjeta gráfica, la escena baja su resolución si va lenta, se detiene al cambiar de pestaña y queda fija para quien pidió menos movimiento en su sistema.

## Límites conocidos

- El ritmo con que vibra un tutor es simulado: el navegador no entrega el volumen de su voz.
- En la entrada, los saludos se escuchan solo si el equipo tiene una voz de ese idioma.
- El reconocedor del navegador entrega texto, no sonidos. A veces "arregla" una palabra mal pronunciada, y entonces la app no se entera. Se resuelve en la etapa 3.
- El corrector tiene unas 25 reglas. Que no marque nada no significa que la frase sea perfecta.
- Las conversaciones siguen un guion: tú respondes libre, pero el tutor no reacciona a tus detalles. Se resuelve en la etapa 2.
- El avance vive en un solo navegador, aunque entres con tu cuenta.

## Etapas

- [x] **1. Hablar.** Objetivo, nivel, tutores, sesiones, corrección y racha.
- [ ] **2. Conversación libre.** Un modelo local con Ollama que responda a lo que dices, dentro del tema y de tu nivel. Las reglas siguen corrigiendo.
- [ ] **3. Oído fino.** Servicio en Python que analice el audio por fonemas para calificar la pronunciación de verdad.
- [ ] **4. Vocabulario visual.** Las palabras más usadas, con imagen, sonido y frase, y repaso espaciado.
- [ ] **5. Gramática y juegos.** Ordenar y completar frases en voz alta. Cada tema se abre a partir de tus propios errores.
- [ ] **6. Modelo del alumno.** Machine learning que estime qué estás por olvidar y elija la práctica de hoy.
- [ ] **7. Cuentas y nube.** Ya se entra con Google o SMS y cada cuenta tiene su avance. Falta sincronizarlo entre dispositivos.

## Ideas para hacerla más interactiva

- **Misiones con meta.** "Consigue que te cambien de vuelo": ganas si convences al tutor, no si respondes cinco preguntas.
- **Personaje difícil.** El mismo tema con un tutor apurado, que habla rápido o interrumpe.
- **Describe la imagen.** Tú ves una escena y el tutor no; tienes que explicársela.
- **Sombra.** Hablas encima del tutor para copiar su ritmo.
- **Tu voz de hace un mes.** Escuchar la misma frase antes y ahora.
- **Día de descanso en la racha.** Uno por semana, para que faltar un día no borre un mes.

## Ideas para que enseñe más

- **Diario hablado.** Un minuto sobre tu día. De ahí salen las palabras que te faltaron.
- **Tu tema, tus palabras.** Pegas la vacante o el correo que te preocupa y la app arma la sesión.
- **Cómo suena de verdad.** "Going to" contra "gonna": entender el inglés hablado, no solo el de libro.
- **Tres formas de decirlo.** La misma idea casual, neutral y formal.

## Datos y materiales

| Fuente | Para qué | Licencia |
| --- | --- | --- |
| [NGSL 1.2](https://www.newgeneralservicelist.com/new-general-service-list) | 2,809 palabras más útiles del inglés general | CC BY-SA 4.0 |
| [NGSL-Spoken 1.2](https://newgeneralservicelist.com/ngsl-spoken) | 721 palabras; la más cercana a nuestro enfoque | Creative Commons, revisar versión |

NGSL permite usar la lista citando a sus autores (Browne, Culligan y Phillips) y compartiendo igual lo que se derive de ella.
Antes de sumar otra fuente se revisa su licencia y se anota aquí. Muchos cursos y libros son gratis para leer, pero no para copiarlos en una app.

# Guardia · Guion de la defensa (8 min)

Consigna: recorrido guiado por la situación problemática mostrando **qué** decisiones tomamos, **cómo** se resolvieron técnicamente y **para qué** le sirven al usuario. Nada de pantallas estáticas: se muestra el prototipo funcionando.

**Antes de entrar:** abrir `prototipo/index.html` en Chrome o Edge, con la ventana a 1280 px. Hacer clic en **Reiniciar demo** y dejar la hora en **19:40**. Abrir además `dashboard.html` en una segunda pestaña, para el minuto 6. Tener el PDF a mano.

---

## 0:00 – 1:00 · El problema (Tomy)

> "Cada vez más familias cuidan a una madre o un abuelo que vive solo, con los hijos repartidos en distintas casas. Hoy todo pasa por un grupo de WhatsApp: '¿alguien le dio la pastilla de la noche?'. La información se pierde y un error con la medicación es grave. Nuestra usuaria es Lucía, 52 años: trabaja todo el día y quiere saber **en 5 segundos** si su mamá, Marta, está bien."

- Contexto de uso: **celular, de pie, apurada**, y a veces el usuario es mayor. De ahí salen todas las decisiones: letra grande, botones grandes y poco texto.

## 1:00 – 2:00 · Identidad visual (Tomy)

- **Logo:** una G que abraza a una persona, con una cruz adentro. La familia contiene, y la salud está en el centro.
- **Paleta:** sale del logo. **Un solo color fuerte, el azul, y solo para lo que se toca** (Von Restorff: lo distinto se encuentra rápido). Verde, ámbar y rojo son un semáforo que todos conocen, siempre con su palabra (WCAG 1.4.1). El rojo es solo para alertas reales: si se usa poco, cuando aparece se nota.
- **Tipografía:** Atkinson Hyperlegible, del Braille Institute, para baja visión. No es estética: responde al usuario.
- **Grilla:** 12 columnas y 1120 px, la misma en las 3 pantallas. En celular pasa a 1 columna.

## 2:00 – 3:00 · Storyboard y wireframes (Mateo)

- Mostrar en el PDF el diagrama del recorrido: **Inicio → Panel → Medicación**, más el atajo «Cargar hoy».
- Decir: "El orden sigue las preguntas de Lucía: ¿qué es esto?, ¿cómo está mamá?, ¿qué tengo que hacer? Es **divulgación progresiva**: cada pantalla muestra solo lo que hace falta en ese paso."
- Wireframes en grises: separan **navegación, contenido y acción**. Mostrar la tabla «Qué sacamos»: menú lateral, carrusel, fotos de banco, texto libre. **Nielsen 8, minimalismo; Hick: menos opciones, decisión más rápida.**

## 3:00 – 4:00 · Pantalla Inicio (Mateo) · *en vivo*

- Señalar **la frase de valor**: dice para quién es, qué resuelve y qué se gana. Es el título más grande de la app (jerarquía).
- **Una sola acción fuerte: Cargar hoy** (azul, 60 px, Fitts). «Ver el panel» es un link para que no compitan (Hick).
- **Texto e imagen:** a la izquierda el mensaje (7 columnas), a la derecha la imagen del producto, el día real de Marta (5 columnas). Decir: "No usamos una foto de banco: la imagen **prueba** lo que dice el texto."
- Hacer clic en **Ver el panel**.

## 4:00 – 5:30 · Pantalla Dashboard (Tomy) · *en vivo*

- «Hola, Tomy» y la frase de estado: **lo primero que se lee es cómo está Marta** (Nielsen 1).
- Bloque **Ahora**: la próxima toma con su botón, la única acción fuerte (Nielsen 7: se resuelve ahí mismo).
- Grupos: 3 acciones · 1 próxima · 4 tomas · 4 datos de familia. **Máximo de 5 a 7 por grupo (Miller)**; «Familia y agenda» es una sola lista (**Gestalt, proximidad**).
- Cambiar **Demo · hora → 21:45**: «Ahora» se pone **rojo** y dice «Toma atrasada». Decir: "Lectura rápida de estados: color y palabra."
- Volver a 19:40 y hacer clic en **Ver detalle**.

## 5:30 – 7:00 · Pantalla Sección «Medicación de hoy» (Mateo) · *en vivo*

- **Jerarquía tipográfica:** título 36 px, hora 21 px, remedio 19 px y dosis 16 px. Nunca menos de 16 px en un dato de salud.
- **Escalas adaptables:** hacer clic en **A+** dos veces. Toda la escala sube junta (todo está en rem) y se recuerda en las 3 pantallas. Volver con A−.
- Cada fila sigue el orden en que se busca: **hora → remedio → dosis → estado → acción**.
- Hacer clic en **Registrar toma** en Atorvastatina. Aparece la **confirmación**: decir "Faltan más de 1 hora, así que pedimos confirmar. Es **fricción intencional**: en salud, prevenir el error (Nielsen 5) vale más que un toque extra." Elegir **Sí, ya la tomó**.
- Feedback inmediato: tilde, fila verde, anillo en **4/4** y el aviso con **Deshacer** (Norman; Nielsen 3, control y libertad).
- **Comunicación transparente:** cada toma dice **quién y a qué hora** («Tomada · Lucía 07:05»).

## 7:00 – 8:00 · Cómo está construido (Mateo) · *en vivo*

- Pasar a la **otra pestaña** (el Panel): ya dice **«Ya tomó todo»** sin recargar. Decir: "Esa es la propuesta de valor: lo que registra uno lo ve toda la familia."
- Decir: "Lo logramos con una arquitectura **MVC** y cuatro patrones. Un **Repository** es el único lugar que sabe dónde se guardan los datos. El **Observer** avisa a todas las pantallas cuando algo cambia, incluso entre pestañas. Con **State**, cada estado sabe su color y su botón. Y con **Command**, cada acción sabe deshacerse. Si mañana hay un servidor, cambiamos solo el Repository."
- Cierre: decir "Cada color, tamaño y botón responde a una pregunta: **¿le sirve a Lucía para saber en 5 segundos si su mamá está bien?** Si no, lo sacamos."

---

## Preguntas probables del tribunal

| Pregunta | Respuesta corta |
|---|---|
| ¿Por qué azul y no violeta, como en el moodboard inicial? | Al cerrar el logo, la paleta salió de él: marca e interfaz son una sola cosa. El azul transmite calma y confianza, y es el único color de acción. |
| ¿Por qué no hay una foto en Inicio? | La imagen es el producto real funcionando. Una foto de banco no informa nada y resta credibilidad. Es integración de texto e imagen: la imagen prueba el texto. |
| ¿Para qué el diálogo de confirmación? ¿No suma un paso? | Solo aparece si faltan más de 60 minutos, es decir, en el caso raro. Registrar por error una toma de salud puede hacer que nadie se la dé. Fricción intencional, Nielsen 5. |
| ¿Por qué el rojo casi no aparece? | Si todo es rojo, nada es urgente. Lo reservamos para atrasos y cambios de medicación. |
| ¿Cómo es accesible? | Contraste mayor a 4.5:1 en modo claro y oscuro, estado siempre con palabra, foco visible, todo usable con teclado, letra ajustable, `prefers-reduced-motion`, lector de pantalla (`role="status"`). |
| ¿Por qué no usaron React o un framework? | Son 3 pantallas y el prototipo tenía que abrirse con doble clic sin instalar nada. La separación la da MVC, no una librería. |
| ¿Qué es responsive acá? | La grilla pasa de 12 columnas a 1, la navegación baja a la zona del pulgar y los botones de acción ocupan todo el ancho. |
| ¿Qué quedó afuera? | Login, base de datos real y notificaciones push. «Anotar visita» y «Agendar turno» muestran un aviso (feedback: nunca se toca algo sin que pase nada). |
| ¿Por qué Atkinson Hyperlegible? | La hizo el Braille Institute para baja visión: diferencia la I, la l y el 1. En un nombre de remedio, confundir letras es un riesgo real. |

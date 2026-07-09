---
version: 2.0.0
estado: aprobado
doc: DOC-3-UI/UX
titulo: Diseño UI/UX - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-06-30
depende-de: DOC-2-TRD
habilita: DOC-4-AppFlow
aprobado: true
---

# DOC-3 — Diseño UI/UX
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 3.1 Principios de experiencia

Los principios de experiencia de Mentor Digital 360 han sido definidos a partir del contexto operativo del estudiante, priorizando la reducción del estrés y el uso eficiente del tiempo en pantalla para combatir la distracción.

1. **Principio: Fricción Cero en el Registro**
   * **Significa:** El registro diario de datos debe requerir el menor esfuerzo cognitivo y físico posible. Un solo formulario unificado accesible desde la pantalla principal que se complete en menos de 1 minuto.
   * **No significa:** Omitir campos importantes o no persistir los datos de los tres pilares.
   * **Ejemplo de decisión:** Los estados emocionales y físicos se seleccionan mediante un conjunto simple de botones con emojis en lugar de escribir descripciones extensas o deslizar barras numéricas complejas.

2. **Principio: Dashboard Directo y Estructurado**
   * **Significa:** La interfaz principal (Dashboard 360) muestra en un solo vistazo el estatus consolidado del usuario en sus tres pilares (Académico, Bienestar y Aspiraciones), permitiendo una rápida autoevaluación.
   * **No significa:** Sobrecargar la pantalla con historiales largos de tareas completadas o gráficas complejas en esta primera fase.
   * **Ejemplo de decisión:** Cada pilar ocupa un módulo visual bien diferenciado (tipo tarjeta) con un color de acento propio que indica el estado del día con un vistazo rápido.

3. **Principio: Mentoría Concisa y Empática**
   * **Significa:** La interacción con la IA (Bot de Mentoría) debe ser fluida, reconfortante y accionable, enfocada en aliviar el estrés y combatir la procrastinación.
   * **No significa:** Fomentar sesiones de chat infinitas que aumenten el tiempo frente a la pantalla y generen distracción.
   * **Ejemplo de decisión:** Las respuestas del bot se limitan a un máximo de 3 párrafos cortos orientados a un consejo práctico o frase motivacional inmediata, y se añaden sugerencias de preguntas rápidas (chips de interacción) para no obligar al usuario a escribir.

---

### 3.2 Identidad visual base

La identidad visual busca transmitir serenidad, enfoque y dinamismo moderado para transformar el celular de un foco de estrés a un mentor personal.

#### Paleta de colores (Esquema Dark Mode Personalizable)
Para reducir la fatiga visual en pantallas móviles y mantener una estética premium, se adopta un fondo oscuro común. El usuario puede alternar la paleta de acentos del sistema entre dos perfiles psicológicos:

* **Fondos del Sistema (Comunes):**
  * Fondo Principal: Deep Dark Slate (`#0f172a` / HSL 222, 47%, 11%)
  * Fondo de Tarjetas/Módulos: Dark Slate (`#1e293b` / HSL 220, 40%, 18%)
  * Bordes y Líneas de división: Border Slate (`#334155` / HSL 215, 25%, 27%)
  * Texto Primario: Pure White / Light Slate (`#f8fafc` / HSL 210, 40%, 98%)
  * Texto Secundario / Etiquetas: Muted Slate (`#94a3b8` / HSL 215, 16%, 70%)

* **Perfil 1: Tema Frío ("Estabilidad & Confianza Profunda") - [Por Defecto]**
  * *Propósito:* Fomentar la estabilidad emocional, la confianza intelectual y una comunicación reflexiva y profunda con el mentor.
  * *Pilar Académico (Concentración):* Índigo Cobalto (`#6366f1` / HSL 239, 84%, 66%)
  * *Pilar Bienestar (Calma mental):* Azul Océano (`#3b82f6` / HSL 221, 83%, 53%)
  * *Pilar Aspiraciones (Persistencia):* Verde Menta / Teal (`#0d9488` / HSL 174, 84%, 31%)

* **Perfil 2: Tema Cálido ("Pasión, Extroversión & Enfoque Activo")**
  * *Propósito:* Favorecer la atracción física, la pasión, la extroversión y la motivación enérgica para salir de la procrastinación.
  * *Pilar Académico (Acción inmediata):* Naranja Enérgico (`#f97316` / HSL 25, 95%, 53%)
  * *Pilar Bienestar (Pasión / Emoción):* Rosa Pasión (`#ec4899` / HSL 327, 83%, 58%)
  * *Pilar Aspiraciones (Deseo / Impulso):* Coral Cálido (`#f43f5e` / HSL 350, 89%, 60%)

* **Estados del Sistema (Comunes):**
  * Éxito: Emerald Green (`#10b981` / HSL 160, 84%, 39%)
  * Error: Coral Red (`#ef4444` / HSL 0, 84%, 60%)
  * Advertencia: Warm Amber (`#f59e0b` / HSL 38, 92%, 50%)

* **Mecanismo de Personalización:**
  El Dashboard (SCR-01) incluye un interruptor rápido (toggle/switch) de tema en la barra superior. Al activarse, cambia las variables CSS globales (`--color-academic`, `--color-wellbeing`, `--color-aspirations`) y almacena la elección en `localStorage` (`user_theme_preference: "cold" | "warm"`) para que persista automáticamente.

#### Tipografía
* **Familia Tipográfica:** **Outfit** (o **Inter** como fallback del navegador).
* **Jerarquía Visual:**
  * Título Principal (Pantallas): `24px` / Bold (`font-weight: 700`)
  * Título de Módulo/Sección: `18px` / SemiBold (`font-weight: 600`)
  * Texto del Cuerpo / Datos: `15px` / Regular (`font-weight: 400`)
  * Subtextos / Etiquetas: `12px` / Regular (`font-weight: 400`), color atenuado.

#### Tono de comunicación
* **Tratamiento:** El sistema se dirige al usuario tuteándolo ("tú"), de manera empática pero orientada a metas.
* **Mensajes de Error:** Nunca exponen términos de base de datos ni códigos técnicos. Explican el problema de forma humana ("No pudimos conectar con el Mentor. Revisa tu internet e inténtalo de nuevo").
* **Mensajes de Éxito:** Se acompañan de pequeñas frases motivadoras aleatorias ("¡Día registrado! Sigue así", "¡Buen trabajo! Has completado una tarea clave").

---

### 3.3 Pantallas principales esbozadas

#### SCR-01: Dashboard 360 (Pantalla de Inicio)
* **Propósito:** Vista general del progreso del día en los tres pilares del estudiante y acceso directo a las herramientas.
* **Elementos obligatorios:**
  * Encabezado con la fecha de hoy y un saludo motivacional dinámico.
  * Tarjeta **Pilar Académico**: Lista de las últimas 3 tareas (con etiqueta de "Prioridad" o "Repaso" si está activo) y opción de marcarlas como completadas.
  * Tarjeta **Pilar Bienestar**: Estado emocional y físico de hoy (representado con emojis o vacío si no se ha registrado aún).
  * Tarjeta **Pilar Aspiraciones**: Nombre de la meta actual (ej. "Ahorro Viaje a Japón") y una **Barra de Progreso Visual** que muestra el porcentaje completado.
  * Botón Flotante de Acción Rápida (FAB): Botón central destacado para abrir el Formulario de Registro Integral.
  * Barra de navegación inferior simple: Inicio (Dashboard) y Chat con Mentor.

#### SCR-02: Formulario de Registro Integral
* **Propósito:** Entrada única de datos diarios para evitar dispersión en múltiples pantallas.
* **Elementos obligatorios:**
  * Título de pantalla: "Registro del Día".
  * **Sección Académica:** Input de texto para agregar una tarea nueva y selector de prioridad (Etiqueta: Prioridad / Repaso).
  * **Sección Bienestar:** Grid de 5 emojis de selección rápida para el estado emocional (😢, 😕, 😐, 🙂, 😄) y 3 botones para el estado físico (Cansado, Normal, Activo).
  * **Sección Aspiraciones:** Input numérico opcional para registrar avance o ahorro para la meta activa ("Registrar ahorro/progreso ($)").
  * Botones de pie: "Guardar Registro" (destacado) y "Cancelar".

#### SCR-03: Chat con el Mentor Bot
* **Propósito:** Canal de interacción con la IA para obtener soporte emocional y académico.
* **Elementos obligatorios:**
  * Historial de mensajes en formato de burbujas (usuario a la derecha en color Indigo, Mentor a la izquierda en Slate).
  * Indicador de escritura del Bot (tres puntos parpadeando).
  * Caja de entrada de texto inferior con botón de enviar.
  * Módulo de sugerencias rápidas (Chips en la parte superior del teclado, ej: *"Necesito motivación"*, *"Tengo flojera de estudiar"*, *"Consejo para el estrés"*).

---

### 3.4 Patrones de interacción

* **Confirmación de Registros:** Al guardar el Formulario de Registro, la pantalla se cierra, regresa al Dashboard y muestra una confirmación temporal tipo Toast ("¡Registro diario guardado! +1 día de hábito").
* **Estado de Carga (Loading):** Durante la consulta a la Edge Function de Supabase para el Bot de Mentoría, se inactiva el input de texto del chat y se muestra la burbuja de carga del bot para evitar envíos duplicados.
* **Estados Vacíos (Empty States):**
  * Si no hay tareas en el Dashboard Académico, se muestra el mensaje: *"¡Todo al día! No tienes tareas pendientes. Tómate un respiro."*
  * Si no hay meta configurada en Aspiraciones: *"Define tu próxima meta o viaje para empezar a ahorrar."*
* **Confirmación de Eliminación:** Para evitar pérdidas accidentales, al borrar o cancelar una tarea o meta se muestra un diálogo de confirmación simple.

---

### 3.5 Restricciones de dispositivo y accesibilidad

* **Optimización Táctil (Mobile-First):** Diseñado específicamente para pantallas táctiles de smartphones. El tamaño de los elementos clicables (botones, chips, emojis) debe ser de al menos `44px x 44px` con espaciado de seguridad de mínimo `8px` para evitar pulsaciones erróneas.
* **Contraste de Color:** La paleta de colores oscuros mantiene una relación de contraste de al menos `4.5:1` para el texto contra el fondo Slate, facilitando la lectura nocturna sin fatigar los ojos.
* **Persistencia Offline Transparente:** Si no hay internet al enviar el Formulario de Registro, el sistema almacena los datos localmente en `localStorage`, notifica con un Toast naranja ("Sin conexión. Guardado en dispositivo. Se sincronizará al volver la red") y actualiza el Dashboard localmente de inmediato para no cortar la experiencia del usuario.
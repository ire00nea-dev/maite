---
version: 2.0.0
estado: aprobado
doc: DOC-4-AppFlow
titulo: AppFlow - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-06-30
depende-de: DOC-3-UI/UX
habilita: DOC-5-Backend
aprobado: true
---

# DOC-4 — AppFlow
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 4.1 Inventario de pantallas

* **SCR-01: Dashboard 360 (Pantalla Principal)**
  * **Propósito:** Muestra un resumen visual de las tres áreas del estudiante (Académico, Bienestar y Aspiraciones), permite alternar la paleta de colores (Cálido/Frío) y navegar al chat o registro.
  * **Rol con acceso:** Estudiante.
  * **Pantalla pública o protegida:** Pública (protección local mediante `device_id`).

* **SCR-02: Formulario de Registro Integral**
  * **Propósito:** Permite ingresar los datos diarios en un solo lugar: agregar una nueva tarea académica (etiqueta prioridad/repaso), registrar el bienestar físico y emocional (emojis/botones), y abonar a la meta de aspiraciones.
  * **Rol con acceso:** Estudiante.
  * **Pantalla pública o protegida:** Pública.

* **SCR-03: Chat con el Mentor Bot**
  * **Propósito:** Interfaz conversacional con el bot de IA para recibir soporte emocional, consejos académicos y motivación.
  * **Rol con acceso:** Estudiante.
  * **Pantalla pública o protegida:** Pública.

* **SCR-04: Configuración de Metas**
  * **Propósito:** Formulario rápido para crear o editar la meta de aspiración (nombre del viaje/meta, monto objetivo y ahorro inicial).
  * **Rol con acceso:** Estudiante.
  * **Pantalla pública o protegida:** Pública.

---

### 4.2 Mapa de transiciones

| Origen | Acción del Usuario | Destino | Condición / Efecto |
|---|---|---|---|
| **SCR-01** | Toca botón flotante "+" (Registrar Día) | **SCR-02** | Ninguna. Abre formulario en blanco. |
| **SCR-01** | Toca pestaña "Mentor" (Navegación inferior) | **SCR-03** | Ninguna. Abre chat conversacional. |
| **SCR-01** | Toca tarjeta de "Aspiraciones" o la barra de progreso | **SCR-04** | Ninguna. Abre formulario de configuración de la meta. |
| **SCR-01** | Presiona interruptor de color (Cálido / Frío) | **SCR-01** | Modifica variables CSS y persiste la opción en `localStorage`. |
| **SCR-02** | Completa campos y toca "Guardar Registro" | **SCR-01** | **Si hay red:** Sincroniza con Supabase. **Si está offline:** Guarda localmente y encola sincronización. Muestra Toast de éxito. |
| **SCR-02** | Toca botón "Cancelar" o botón de retroceso | **SCR-01** | Descarta cambios. Regresa al Dashboard. |
| **SCR-03** | Toca pestaña "Inicio" (Navegación inferior) | **SCR-01** | Ninguna. Regresa al Dashboard. |
| **SCR-03** | Toca un chip de sugerencia rápida o envía texto | **SCR-03** | Envía mensaje, muestra carga y espera respuesta del bot de IA. |
| **SCR-04** | Completa campos de la meta y toca "Guardar Meta" | **SCR-01** | Registra la meta en Supabase/Local y actualiza la tarjeta de Aspiraciones. |
| **SCR-04** | Toca botón "Cancelar" | **SCR-01** | Regresa sin modificar la meta actual. |

---

### 4.3 Estados alternativos por pantalla

#### SCR-01 (Dashboard 360)
* **Estado Vacío (Sin Tareas / Sin Meta):**
  * Si no hay tareas pendientes en la sección Académica, se muestra un texto motivacional verde: *"¡Todo completado! Disfruta de tu tiempo libre o lee un libro."*
  * Si no se ha configurado ninguna meta en Aspiraciones, se muestra la tarjeta de Aspiraciones atenuada con el texto: *"Sin meta activa. Haz clic aquí para establecer tu meta o plan de viaje."*
* **Estado de Carga:** Se muestran placeholders grises animados (shimmer load) sobre las tarjetas de tareas y de metas mientras se recuperan los datos.
* **Estado de Error / Offline:** Si la sincronización remota falla, se despliega un pequeño banner naranja en la parte superior: *"Operando en modo offline. Los datos se guardan en tu dispositivo."*. Se cargan los datos almacenados en `localStorage`.

#### SCR-02 (Formulario de Registro)
* **Estado Vacío:** Campos de texto y numéricos vacíos. En Bienestar, no hay ningún emoji seleccionado.
* **Estado de Envío (Loading):** Al presionar "Guardar Registro", el botón principal cambia a *"Procesando..."*, se muestra un pequeño spinner y se deshabilitan las entradas para evitar inserciones duplicadas.
* **Estado de Validación Errónea:** Si el usuario no selecciona el estado emocional (campo obligatorio), el sistema resalta el contorno de la sección en rojo y muestra un mensaje: *"Selecciona cómo te sientes hoy para continuar"*.

#### SCR-03 (Chat con el Mentor Bot)
* **Estado de Bienvenida (Sin Historial):** Si es la primera conversación, el chat carga una primera burbuja del bot con el mensaje: *"¡Hola! Soy tu Mentor Digital 360. Cuéntame cómo vas con tus estudios hoy o cómo te sientes emocionalmente. Estoy aquí para motivarte."*
* **Estado de Espera (Thinking):** Tras enviar un mensaje, la entrada de texto se bloquea y se renderiza una burbuja con tres puntos animados (*"El Mentor está pensando..."*).
* **Estado de Falla de IA:** Si la Edge Function o Gemini API fallan, el bot responde con una burbuja de error: *"Tengo problemas para procesar tus pensamientos en este momento. ¿Quieres reintentar?"* junto a un botón de "Reintentar".

---

### 4.4 Puntos de bifurcación por rol o condición

* **Inicialización de la Aplicación (Device ID):**
  * Al iniciar, la app verifica si existe la variable `device_id` en el `localStorage`.
  * **Si NO existe:** Genera un UUID v4 (ej. `dev_8f2a17...`) y lo guarda. Este ID identificará de forma única los datos del estudiante en Supabase sin requerir autenticación.
  * **Si existe:** Utiliza el ID existente para solicitar los registros en Supabase.
* **Envío de Datos (Red vs. LocalStorage):**
  * Al guardar en **SCR-02**, la app hace un ping rápido o evalúa `navigator.onLine`.
  * **Con Conectividad:** Envía los datos directamente a la base de datos de Supabase.
  * **Sin Conectividad (Offline):** Guarda el registro en un array de pendientes en `localStorage` con la bandera `pending_sync: true`. El Dashboard se actualiza de inmediato usando estos datos locales. Al detectar red posteriormente (`online` event), la app sincroniza en segundo plano.

---

### 4.5 Flujos críticos identificados

#### Flujo 1: Registro Diario Integral (Fricción Cero)
* **Actor:** Estudiante.
* **Inicio:** SCR-01 (Dashboard 360).
* **Pasos:**
  1. El usuario está en **SCR-01** y hace clic en el botón flotante **"+"**.
  2. La app transiciona a **SCR-02** (Formulario de Registro).
  3. El estudiante escribe una tarea académica nueva (ej. *"Repasar álgebra"*), selecciona la etiqueta *"Prioridad"*, pulsa el emoji 😄 para su emoción, y escribe un ahorro de `$10` para su viaje en la sección de Aspiraciones.
  4. Hace clic en **"Guardar Registro"**.
  5. El sistema deshabilita controles, procesa de forma síncrona, guarda los datos, muestra el Toast: *"¡Registro diario guardado con éxito! +1 día de autogestión"* y lo devuelve a **SCR-01**.
* **Fin:** **SCR-01** (Dashboard) mostrando la nueva tarea en el listado, el emoji del día en la tarjeta de bienestar, y la barra de progreso de aspiraciones incrementada.

#### Flujo 2: Consulta y Diálogo con el Mentor Bot (IA)
* **Actor:** Estudiante.
* **Inicio:** SCR-01 (Dashboard 360).
* **Pasos:**
  1. El usuario toca la pestaña **"Mentor"** en la barra inferior de **SCR-01**.
  2. La app abre **SCR-03** (Chat con el Mentor Bot) mostrando la bienvenida o el historial de mensajes guardados en la base de datos.
  3. El usuario escribe: *"Me siento muy estresado por el examen de mañana"* o hace clic en el chip rápido *"Tengo flojera de estudiar"*.
  4. Presiona **Enviar**. El mensaje se renderiza en la burbuja del usuario.
  5. Se deshabilita la caja de entrada y se muestra el indicador de carga: *"El Mentor está pensando..."*.
  6. La app realiza una llamada HTTP POST a la Edge Function de Supabase (`/mentor-chat`) enviando el mensaje y el estado emocional del usuario.
  7. La Edge Function devuelve la respuesta de Gemini.
  8. El chat oculta la burbuja de carga, renderiza la respuesta del Mentor y vuelve a habilitar la caja de texto.
* **Fin:** **SCR-03** con el consejo del bot visible en pantalla.

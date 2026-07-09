---
version: 1.0.0
estado: aprobado
doc: DOC-7-Ejecucion
titulo: Documento de Ejecución - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-07-01
depende-de: DOC-1-PRD · DOC-2-TRD · DOC-3-UI/UX · DOC-4-AppFlow · DOC-5-Backend · DOC-6-Plan
habilita: construcción del sistema
aprobado: true
---

# DOC-7 — Documento de Ejecución
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 7.1 Declaración formal de aprobación

El orquestador declara formalmente que los seis documentos de planificación del proyecto Mentor Digital 360 están cerrados y aprobados. Este documento autoriza formalmente el inicio de la fase de desarrollo del sistema basándose en la siguiente matriz de versiones y firmas:

* **Declaración de aprobación:**
  * **Proyecto:** Mentor Digital 360 (Autogestión Integral)
  * **Orquestador:** Antigravity
  * **Fecha de aprobación:** 2026-07-01

| Código Documento | Título del Documento | Versión Aprobada | Fecha de Aprobación |
|---|---|---|---|
| **DOC-1-PRD** | Product Requirements Document | `2.0.0` | 2026-06-23 |
| **DOC-2-TRD** | Technical Requirements Document | `2.0.0` | 2026-07-01 |
| **DOC-3-UI/UX** | Diseño UI/UX | `2.0.0` | 2026-07-01 |
| **DOC-4-AppFlow** | AppFlow / Mapa de Navegación | `2.0.0` | 2026-07-01 |
| **DOC-5-Backend** | Esquema de Backend y Base de Datos | `2.0.0` | 2026-07-01 |
| **DOC-6-Plan** | Plan de Implementación y Fases | `2.0.0` | 2026-07-01 |

---

### 7.2 Instrucción al constructor IA

* **Herramienta autorizada:** Gemini / Constructor integrado.
* **Fecha de instrucción:** 2026-07-01

**Instrucción de Construcción:**
> Eres el constructor técnico de este sistema. Tu tarea exclusiva es escribir y desplegar el código que implemente con exactitud y rigor las decisiones especificadas en los 6 documentos de planificación aprobados. No interpretes arbitrariamente, no asumas preferencias personales y no introduzcas funcionalidades fuera del alcance MVP sin consultar primero al orquestador. 
> 
> Antes de generar cualquier línea de código, debes leer comprensivamente:
> 1. **DOC-1-PRD** para entender el problema y la necesidad del estudiante.
> 2. **DOC-2-TRD** para ceñirte al stack (HTML/JS Vanilla + Supabase) y restricciones.
> 3. **DOC-3-UI/UX** para replicar los colores, tipografías y soporte de temas (Cálido/Frío).
> 4. **DOC-4-AppFlow** para estructurar las 4 pantallas (SCR-01 a SCR-04) y el guardado local.
> 5. **DOC-5-Backend** para inicializar las tablas de datos, triggers y la Edge Function de IA.
> 6. **DOC-6-Plan** para construir de manera ordenada fase por fase, completando criterios antes de avanzar.

---

### 7.3 Orden de construcción autorizado

#### PASO 1 — Fundación y Entorno de Desarrollo (Fase 0)
1. Crear la estructura de carpetas en el repositorio local. Inicializar los archivos estáticos `index.html`, `index.css` y `app.js`.
2. Crear el script SQL para inicializar las 5 tablas (`tasks`, `wellbeing_records`, `goals`, `goal_progress`, `chat_messages`) en Supabase. Activar Row Level Security (RLS) en todas.
3. Escribir los triggers en Supabase para el recálculo automático de ahorros y la exclusividad de meta activa.
4. Desplegar el proyecto inicial en Vercel.
5. **Criterio de Aceptación:** URL pública del proyecto activa respondiendo código 200 y conectada a la base de datos de Supabase.

#### PASO 2 — Inicialización del Identificador de Usuario
1. Implementar la rutina en `app.js` que verifica `localStorage`. Si no existe `device_id`, genera un UUID y lo almacena localmente.
2. **Criterio de Aceptación:** Las llamadas directas del cliente a Supabase adjuntan e indexan por el `device_id` generado automáticamente al iniciar.

#### PASO 3 — Dashboard 360 y Formulario Diario (Fase 1 MVP Mínimo)
1. Desarrollar el layout Mobile-First responsivo del Dashboard 360 (**SCR-01**) en Dark Mode. Implementar las variables CSS globales para soportar el selector cromático (**Tema Frío** por defecto / **Tema Cálido** opcional), persistiendo la preferencia del usuario en `localStorage`.
2. Desarrollar el Formulario de Registro Integral (**SCR-02**) para insertar tareas en la tabla `tasks` y el bienestar emocional y físico en `wellbeing_records`.
3. **Criterio de Aceptación:** El estudiante puede agregar una tarea y un estado de bienestar en el formulario diario y verlos inmediatamente reflejados en el Dashboard principal en su dispositivo móvil.

#### PASO 4 — Integración del Mentor Bot de IA
1. Programar y desplegar la Edge Function `/mentor-chat` en Supabase. Configurar la llamada a Gemini API (`gemini-1.5-flash`) inyectando de forma segura la API key desde las variables secretas de Supabase.
2. Construir la interfaz de chat en frontend (**SCR-03**) con burbujas de conversación, chips de sugerencias rápidas e indicador de carga de escritura de la IA.
3. **Criterio de Aceptación:** El chat recupera el historial reciente de la base de datos y genera respuestas motivacionales de IA contextualizadas por el estado emocional del estudiante.

#### PASO 5 — Módulo de Aspiraciones y Clasificación de Tareas (Fase 2)
1. Construir el formulario de Configuración de Metas (**SCR-04**) y añadir la barra de progreso dinámico en el Dashboard para la meta activa.
2. Ampliar el formulario de registro para permitir abonos monetarios a la meta (insertando en `goal_progress` y disparando el trigger de recálculo de sumas).
3. Añadir la clasificación académica de tareas entre etiquetas "Prioridad" y "Repaso".
4. **Criterio de Aceptación:** La barra de progreso visual incrementa su porcentaje acumulado de forma automática tras cada abono diario registrado.

#### PASO 6 — Resiliencia Offline y Sincronización (Fase 3)
1. Implementar la persistencia offline local: si `navigator.onLine` es falso, el formulario se guarda en `localStorage` con la bandera `pending_sync: true` y actualiza la UI al instante.
2. Desarrollar la rutina en background que sincroniza los registros encolados con Supabase tan pronto se active el evento `online`.
3. **Criterio de Aceptación:** Desconexión voluntaria de red, registro de datos exitoso en local, recuperación de red y validación de inserción en Supabase sin duplicación.

---

### 7.4 Restricciones que el constructor no puede ignorar

* **RC-01:** Prohibido escribir claves de APIs, credenciales o secretos en el frontend. Las comunicaciones sensibles (Gemini API) se encapsulan y consumen mediante Supabase Edge Functions.
* **RC-02:** El constructor no puede inventar pantallas. Solo se crearán las identificadas en el inventario: **SCR-01, SCR-02, SCR-03 y SCR-04**.
* **RC-03:** RLS (Row Level Security) activo por defecto en la base de datos para restringir el acceso a los datos de cada dispositivo mediante filtrado estricto por `device_id`.
* **RC-04:** Layout Mobile-First exclusivo. Tamaños de botones mínimos de `44px x 44px` con contrastes aptos para lectura en pantalla móvil.
* **RC-05:** Operación offline transparente. La interfaz no debe bloquearse ante fallas de red en la autogestión diaria.

---

### 7.5 Protocolo de reporte del constructor IA

1. **Avance regular:** Tras finalizar cada paso definido en el §7.3, el constructor debe informar al orquestador qué se ha codificado, confirmar que se cumplen los criterios de aceptación y definir la tarea de inicio del siguiente paso.
2. **Detección de bloqueos:** Si surge una ambigüedad o inconsistencia entre los documentos (ej. el diseño UI contradice el esquema de datos), el desarrollador detendrá la escritura e informará con el identificador del documento y sección en conflicto, esperando instrucción.
3. **Casos no cubiertos:** Ante cualquier decisión no planificada, el constructor propondrá opciones técnicas y esperará la confirmación del orquestador.

---

### 7.6 Artefactos esperados al finalizar

1. **Repositorio de Código:** Código fuente estático HTML/CSS/JS estructurado y comentado, libre de dependencias pesadas y frameworks reactivos.
2. **Infraestructura Backend:** Código Deno TypeScript para la Edge Function `/mentor-chat` y script SQL para la base de datos.
3. **URL en producción:** Aplicación desplegada en Vercel con integración continua activa y base de datos Supabase operativa para pruebas de usuario.

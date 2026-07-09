---
version: 2.0.0
estado: aprobado
doc: DOC-5-Backend
titulo: Esquema de Backend - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-06-30
depende-de: DOC-4-AppFlow
habilita: DOC-6-Plan
aprobado: true
---

# DOC-5 — Esquema de Backend
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 5.1 Entidades de datos y relaciones

El modelo de datos almacena la información estructurada de autogestión del estudiante basándose en un `device_id` para separar la información de cada dispositivo, evitando la fricción de un inicio de sesión tradicional.

#### 1. Entidad: `tasks` (Tareas Académicas)
* **Descripción:** Tareas y temas de repaso del estudiante en su pilar académico.
* **Atributos:**
  * `id` (uuid, primary key, autogenerado)
  * `device_id` (uuid, index, obligatorio): Identificador único del dispositivo del usuario.
  * `title` (text, obligatorio): Descripción de la tarea.
  * `tag` (text, obligatorio): Clasificación (`"prioridad"` o `"repaso"`).
  * `completed` (boolean, default `false`): Estado de finalización.
  * `created_at` (timestamp with time zone, default `now()`)
* **Relaciones:** Ninguna.

#### 2. Entidad: `wellbeing_records` (Registro de Bienestar)
* **Descripción:** Registro diario del estado físico y emocional del estudiante.
* **Atributos:**
  * `id` (uuid, primary key, autogenerado)
  * `device_id` (uuid, index, obligatorio)
  * `emotion` (text, obligatorio): Almacena la emoción seleccionada (ej. `"happy"`, `"neutral"`, `"sad"`).
  * `physical_state` (text, obligatorio): Almacena el estado físico (ej. `"active"`, `"normal"`, `"tired"`).
  * `created_at` (timestamp with time zone, default `now()`): Fecha y hora del registro diario.
* **Relaciones:** Ninguna.

#### 3. Entidad: `goals` (Metas y Aspiraciones)
* **Descripción:** Aspiraciones de mediano plazo (ej. viajes o proyectos personales).
* **Atributos:**
  * `id` (uuid, primary key, autogenerado)
  * `device_id` (uuid, index, obligatorio)
  * `title` (text, obligatorio): Nombre de la meta (ej. *"Viaje a Japón"*).
  * `target_amount` (numeric, obligatorio): Monto total requerido para cumplir la meta.
  * `current_amount` (numeric, default `0`): Monto actual acumulado.
  * `active` (boolean, default `true`): Indica si es la meta de seguimiento actual.
  * `created_at` (timestamp with time zone, default `now()`)
* **Relaciones:**
  * `goal_progress` (1 a muchos, borrado en cascada).

#### 4. Entidad: `goal_progress` (Historial de Abonos a Metas)
* **Descripción:** Registra las aportaciones financieras o de avance hacia una meta específica.
* **Atributos:**
  * `id` (uuid, primary key, autogenerado)
  * `goal_id` (uuid, foreign key referencias `goals.id` con borrado en cascada)
  * `amount` (numeric, obligatorio): Aporte registrado en esta transacción.
  * `created_at` (timestamp with time zone, default `now()`)
* **Relaciones:**
  * `goals` (muchos a 1).

#### 5. Entidad: `chat_messages` (Historial del Bot de Mentoría)
* **Descripción:** Historial de mensajes de la conversación entre el estudiante y el mentor de IA.
* **Atributos:**
  * `id` (uuid, primary key, autogenerado)
  * `device_id` (uuid, index, obligatorio)
  * `sender` (text, obligatorio): Identifica quién envía (`"user"` o `"bot"`).
  * `message` (text, obligatorio): Contenido del mensaje.
  * `created_at` (timestamp with time zone, default `now()`)
* **Relaciones:** Ninguna.

---

### 5.2 Operaciones por entidad

#### Entidad: `tasks`
* **Crear:** Permitido a nivel cliente asignando el `device_id` local.
* **Leer:** Filtrado por `device_id` para mostrar solo las tareas del estudiante actual.
* **Actualizar:** Permitido cambiar el estado `completed` o editar el texto/etiqueta.
* **Eliminar:** Eliminación física permitida por el cliente para tareas antiguas o canceladas.

#### Entidad: `wellbeing_records`
* **Crear:** Permitido una vez al día por `device_id` (formulario unificado).
* **Leer:** Lectura del historial diario del usuario filtrado por `device_id`.
* **Actualizar / Eliminar:** Deshabilitado para mantener la trazabilidad e integridad del historial emocional del estudiante.

#### Entidad: `goals`
* **Crear:** Permitido al configurar una aspiración.
* **Leer:** Lectura de metas activas e inactivas.
* **Actualizar:** Permitido cambiar a `active = false` o editar el nombre/monto.
* **Eliminar:** Eliminación física permitida (arrastra en cascada su historial de abonos).

#### Entidad: `goal_progress`
* **Crear:** Registro al añadir dinero o avance desde el formulario diario.
* **Leer:** Lectura histórica asociada a una meta específica.
* **Actualizar / Eliminar:** No permitido (los abonos históricos son de solo registro).

#### Entidad: `chat_messages`
* **Crear:** Inserta el mensaje del usuario al enviar y el del bot al responder (a través de la Edge Function).
* **Leer:** Obtiene los últimos 50 mensajes de chat ordenados cronológicamente por `device_id`.
* **Actualizar / Eliminar:** No permitido.

---

### 5.3 Reglas de negocio invisibles

#### RN-01: Exclusividad de la Meta Activa
* **Regla:** Solo puede existir una meta de aspiración activa (`active = true`) a la vez por cada `device_id`.
* **Cuándo se aplica:** Al insertar o actualizar una meta como activa en la tabla `goals`.
* **Qué datos involucra:** Tabla `goals`.
* **Acción:** Trigger en PostgreSQL que, al marcar una fila como `active = true`, automáticamente cambia a `active = false` todos los demás registros que tengan el mismo `device_id`.

#### RN-02: Sincronización Automática de Ahorros
* **Regla:** El atributo `current_amount` de la tabla `goals` debe ser la suma de todos los registros asociados en `goal_progress`.
* **Cuándo se aplica:** Al insertar un nuevo registro en `goal_progress`.
* **Qué datos involucra:** `goals` y `goal_progress`.
* **Acción:** Trigger en PostgreSQL que, tras un insert en `goal_progress`, recalcula la suma total de los abonos para ese `goal_id` y actualiza la columna `current_amount` en la fila correspondiente de `goals`.

#### RN-03: Límite de Registro Diario de Bienestar
* **Regla:** Se restringe a un máximo de un registro de bienestar por día por cada dispositivo.
* **Cuándo se aplica:** Al intentar insertar un registro en `wellbeing_records`.
* **Qué datos involucra:** Tabla `wellbeing_records`.
* **Acción:** Restricción de base de datos o lógica cliente que verifica si ya existe un registro con el mismo `device_id` y la misma fecha (`created_at::date = CURRENT_DATE`). Si existe, se rechaza la inserción o se actualiza el registro del día.

---

### 5.4 Control de acceso por rol — RBAC

Dado que el sistema carece de autenticación con inicio de sesión (`WONT`), el nivel de acceso se maneja bajo el rol de base de datos anónimo (`anon`) de Supabase, configurando Row Level Security (RLS) basado en la verificación del `device_id` provisto por el cliente.

* **Rol Único: `anon` (Cliente Móvil Anónimo)**
  * **Descripción:** Estudiante que accede de forma local. Su identidad se asocia al `device_id` en sus peticiones HTTP.
  * **Nivel de acceso:** Lectura y escritura en sus propios registros.

#### Políticas Row Level Security (RLS) en PostgreSQL:

* **Tabla `tasks`:**
  * `CREATE`: Permitido a cualquier cliente.
  * `SELECT`, `UPDATE`, `DELETE`: Permitido solo si el `device_id` del registro coincide con la consulta del cliente (`device_id = client_header_id` o se filtra localmente en la app cliente).
* **Tabla `wellbeing_records`:**
  * `CREATE`: Permitido a cualquier cliente.
  * `SELECT`: Solo si coincide `device_id`.
  * `UPDATE`, `DELETE`: Bloqueado para todos.
* **Tabla `goals` y `goal_progress`:**
  * `CREATE`: Permitido.
  * `SELECT`, `UPDATE`, `DELETE`: Solo si coincide el `device_id` asociado.
* **Tabla `chat_messages`:**
  * `CREATE`: Permitido.
  * `SELECT`: Solo si coincide `device_id`.
  * `UPDATE`, `DELETE`: Bloqueado.

---

### 5.5 Estructura de conexión con Supabase

* **Autenticación:** Desactivada. No se utiliza el gestor `supabase.auth` para evitar fricción.
* **Base de Datos:** 5 tablas creadas con RLS activo en el esquema `public`.
* **Supabase Edge Functions:**
  * **Función `/mentor-chat` (Deno / TypeScript):**
    * **Propósito:** Actúa como proxy seguro y conector con Gemini API para interactuar con el bot de mentoría.
    * **Entrada:** `{ message: string, device_id: string }`
    * **Procesamiento:**
      1. Lee los últimos 5 mensajes de la tabla `chat_messages` para este `device_id` para dotar de contexto conversacional reciente al modelo.
      2. Lee la última emoción registrada hoy en `wellbeing_records` para contextualizar el estado de ánimo.
      3. Ejecuta la consulta a la API de Gemini (`gemini-1.5-flash`) pasando la clave de API segura y el System Prompt del mentor.
      4. Inserta el mensaje del usuario en la tabla `chat_messages`.
      5. Inserta la respuesta generada por Gemini en la tabla `chat_messages`.
    * **Salida:** `{ response: string }`

---

### 5.6 Correspondencia AppFlow — datos

| ID Pantalla | Entidad que Alimenta | Operación de Datos Requerida |
|---|---|---|
| **SCR-01** (Dashboard) | `tasks` | `SELECT` (tareas no completadas filtradas por `device_id`) |
| **SCR-01** (Dashboard) | `wellbeing_records` | `SELECT` (último registro emocional del día actual por `device_id`) |
| **SCR-01** (Dashboard) | `goals` | `SELECT` (meta activa filtrada por `device_id` y `active = true`) |
| **SCR-02** (Registro) | `tasks` | `INSERT` (nueva tarea con título y etiqueta) |
| **SCR-02** (Registro) | `wellbeing_records` | `INSERT` (nuevo registro de emoción y estado físico) |
| **SCR-02** (Registro) | `goal_progress` | `INSERT` (nuevo aporte numérico asociado al `goal_id` de la meta activa) |
| **SCR-03** (Chat Mentor) | `chat_messages` | `SELECT` (últimos 50 mensajes de chat ordenados por fecha) |
| **SCR-03** (Chat Mentor) | `/mentor-chat` (Edge Function) | `POST` (envía mensaje de usuario y retorna la respuesta de la IA) |
| **SCR-04** (Metas) | `goals` | `INSERT` (crea nueva meta) / `UPDATE` (marca antiguas metas a inactivas y edita montos) |
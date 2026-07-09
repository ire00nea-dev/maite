---
version: 2.0.0
estado: aprobado
doc: DOC-6-Plan
titulo: Plan de Implementación - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-06-30
depende-de: DOC-5-Backend
habilita: DOC-7-Ejecucion
aprobado: true
---

# DOC-6 — Plan de Implementación
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 6.1 Definición explícita del MVP mínimo

El MVP mínimo de Mentor Digital 360 se enfoca en resolver la fricción del registro diario de tareas/bienestar y proporcionar consejos del bot de IA para mitigar la procrastinación en dispositivos móviles, limitando la complejidad inicial.

* **Funcionalidades Incluidas (Fase 1):**
  * **Dashboard 360 (Básico):** Interfaz móvil en Dark Mode con selector cromático (Tema Cálido / Tema Frío) persistente en `localStorage` y visualización de dos pilares: Académico (tareas del día) y Bienestar (estado emocional/físico de hoy).
  * **Formulario de Registro Integral (Básico):** Panel de entrada rápida para crear tareas académicas y seleccionar bienestar emocional (emojis) y físico.
  * **Bot de Mentoría (IA):** Chat con burbujas de conversación conectado a la API de Gemini (`gemini-1.5-flash`) mediante Supabase Edge Functions, con chips de preguntas rápidas preestablecidas.
  * **Base de datos y Persistencia:** Creación de registros asociados a un `device_id` para guardar el progreso sin requerir autenticación de usuarios.
* **Funcionalidades Diferidas (Fase 2):**
  * **Pilar de Aspiraciones completo:** Definición de metas (SCR-04), abonos financieros desde el registro integral, y renderizado de la **Barra de Progreso Visual** de metas.
  * **Sistema de Etiquetas Académicas:** Clasificación de tareas en *"Prioridad"* vs *"Repaso"*.
* **Justificación:**
  * El éxito de la app se mide en la adopción del hábito diario de autogestión (§1.5 del PRD: registrar una tarea y un estado diariamente). La gestión financiera/de viajes (aspiraciones) y las etiquetas académicas son altamente deseables para motivar al usuario (SHOULD), pero su ausencia no impide evaluar si el sistema de registro rápido y mentoría por IA combate la procrastinación inicial.

---

### 6.2 Fases del proyecto

#### Fase 0 — Fundación e Infraestructura
* **Objetivo:** El entorno del proyecto está preparado, el repositorio está configurado y los servicios cloud de base de datos y hosting están vinculados con despliegue automático.
* **Entregable verificable:** URL pública activa que muestra una página base y se conecta a Supabase para verificar lectura/escritura del `device_id`.
* **Criterio de terminado:** El pipeline de CI/CD (Vercel) compila y actualiza al subir cambios a la rama principal de Git.

#### Fase 1 — Núcleo del MVP Mínimo (Fase Crítica)
* **Objetivo:** Construir e integrar el Dashboard, el formulario diario de tareas y bienestar, y el bot de mentoría por IA.
* **Entregable verificable:** Un estudiante puede registrar una tarea y su estado físico/emocional diariamente en su móvil y conversar con el bot de IA, persistiendo los datos de forma remota.
* **Criterio de terminado:** Pruebas completas de flujo de chat de IA y registro diario exitosas en producción.

#### Fase 2 — Módulo de Aspiraciones y Etiquetas (Completitud del Alcance)
* **Objetivo:** Implementar la tarjeta de Aspiraciones con su barra de progreso visual, el formulario de metas (SCR-04) y el sistema de etiquetas académicas.
* **Entregable verificable:** El usuario define una meta con un monto objetivo, realiza abonos desde el registro diario y clasifica sus tareas en "Prioridad" o "Repaso".
* **Criterio de terminado:** El Dashboard muestra la meta activa con su progreso acumulado sincronizado en tiempo real a través de los triggers de PostgreSQL.

#### Fase 3 — Soporte Offline, Optimización y Cierre
* **Objetivo:** Habilitar la persistencia offline total del registro en `localStorage` y su sincronización en segundo plano, pulir la latencia y validar criterios de éxito.
* **Entregable verificable:** La app permite registrar datos sin conexión a internet, actualiza la UI localmente y sube los datos a Supabase al recuperar red.
* **Criterio de terminado:** Validación del tiempo de interacción promedio de registro diario (< 1 minuto, cumpliendo el umbral del PRD).

---

### 6.3 Tareas concretas por fase

| ID Tarea | Fase | Descripción | Dependencias | Criterio de Terminado | Responsable |
|---|---|---|---|---|---|
| **TAREA-01** | 0 | Inicializar repositorio Git y estructurar proyecto Frontend Vanilla. | Ninguna | Archivos `index.html`, `index.css`, `app.js` listos. | Orquestador |
| **TAREA-02** | 0 | Configurar la base de datos de Supabase con el esquema de tablas. | Ninguna | Tablas `tasks`, `wellbeing_records`, `goals`, `goal_progress`, `chat_messages` creadas en Supabase con RLS. | Orquestador |
| **TAREA-03** | 0 | Vincular repositorio Git a Vercel con variables de entorno. | TAREA-01 | URL pública activa (`.vercel.app`) sirviendo el proyecto base. | Orquestador |
| **TAREA-04** | 1 | Desarrollar lógica de cliente para inicialización del `device_id` local. | TAREA-03 | UUID generado y persistido en `localStorage` al primer inicio. | Constructor IA |
| **TAREA-05** | 1 | Construir la interfaz del Dashboard 360 (SCR-01) en Dark Mode con selector cromático. | TAREA-03 | Estructura CSS responsiva con soporte de temas Cálido/Frío en variables CSS. | Constructor IA |
| **TAREA-06** | 1 | Desarrollar el Formulario de Registro (SCR-02) para Académico y Bienestar. | TAREA-02, 05 | Panel que permite insertar una tarea y registrar el bienestar (emojis), con validación local. | Constructor IA |
| **TAREA-07** | 1 | Implementar la Edge Function `/mentor-chat` con Gemini API y conectarla en la UI (SCR-03). | TAREA-02 | Chat conversacional funcional con burbujas de texto e indicador de carga de IA en producción. | Constructor IA |
| **TAREA-08** | 2 | Crear la interfaz de Configuración de Metas (SCR-04) y la barra de progreso. | TAREA-06 | El estudiante define la meta y la barra de progreso en SCR-01 renderiza el avance. | Constructor IA |
| **TAREA-09** | 2 | Agregar abonos de metas y etiquetas de prioridad/repaso en el formulario. | TAREA-08 | El formulario permite abonos y clasificación de tareas con visualización de etiquetas. | Constructor IA |
| **TAREA-10** | 3 | Implementar la lógica offline en `localStorage` y sincronizador automático al detectar red. | TAREA-09 | Registro exitoso sin conexión a internet y sincronización en background en red activa. | Constructor IA |

---

### 6.4 Estrategia de despliegue

1. **Control de versiones:** Repositorio alojado en GitHub.
2. **Hosting Frontend:** Vercel. Despliegue automático de la rama `main`.
3. **Variables de entorno en Vercel:**
   * `SUPABASE_URL`: Endpoint de la API de Supabase.
   * `SUPABASE_ANON_KEY`: Clave pública de acceso cliente.
4. **Backend e Integraciones (Supabase):**
   * Configuración de tablas e índices mediante la consola SQL.
   * Despliegue de la Edge Function `/mentor-chat` mediante Supabase CLI.
   * Variable secreta en Supabase (`GEMINI_API_KEY`) para comunicación con Gemini API.
5. **URL de Producción:** Definida en el panel de Vercel y testeada desde dispositivos móviles de prueba.

---

### 6.5 Riesgos anticipados por fase

#### RIESGO-01 (Fase 1): Latencia alta en la respuesta del Mentor Bot por problemas de conexión a la API de Gemini
* **Probabilidad:** Media | **Impacto:** Alto.
* **Mitigación:** Configurar un timeout de 8 segundos para la consulta HTTP en la Edge Function.
* **Protocolo si ocurre:** Si la Edge Function excede el tiempo o falla, el bot responde con un consejo local motivacional predefinido: *"Recuerda que cada pequeño esfuerzo cuenta hoy. Respira hondo y sigue adelante."* para evitar bloquear al usuario.

#### RIESGO-02 (Fase 3): Pérdida de registros offline si el usuario limpia las cookies/caché del navegador móvil
* **Probabilidad:** Baja | **Impacto:** Medio.
* **Mitigación:** Sincronizar de forma prioritaria en cuanto se recupere la red, reduciendo el tiempo de permanencia de datos pendientes en `localStorage`.
* **Protocolo si ocurre:** Mostrar un mensaje tipo banner sutil informando al usuario que tiene datos pendientes por subir antes de que borre el historial de navegación.

---

### 6.6 Criterio de paso entre fases

* **Paso Fase 0 → Fase 1:**
  Base de datos inicializada en Supabase con RLS habilitado y URL de producción de Vercel activa respondiendo solicitudes HTTP.
* **Paso Fase 1 → Fase 2:**
  El flujo crítico de registro diario (Académico + Bienestar) y el bot conversacional de IA funcionan en producción sin errores para múltiples dispositivos usando `device_id`.
* **Paso Fase 2 → Fase 3:**
  El sistema de abonos a metas, la barra de progreso dinámico y las etiquetas académicas están totalmente integrados en la base de datos y la interfaz de usuario.
* **Paso Fase 3 → Operación Sostenida:**
  La persistencia offline ha sido testeada desconectando la red del terminal y validando la sincronización en background al volver online, con un tiempo de carga inicial de la aplicación inferior a 1.5 segundos.

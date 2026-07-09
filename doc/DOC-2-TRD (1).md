---
version: 2.0.0
estado: aprobado
doc: DOC-2-TRD
titulo: Technical Requirements Document - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-06-30
depende-de: DOC-1-PRD
habilita: DOC-3-UI/UX
aprobado: true
---

# DOC-2 — Technical Requirements Document (TRD)
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 2.1 Stack tecnológico con justificación

El stack tecnológico ha sido seleccionado bajo criterios de simplicidad, rapidez de carga en dispositivos móviles y minimización de fricción en el desarrollo del MVP.

#### Frontend
* **Tecnología:** HTML5, CSS3 (Vanilla) y JavaScript (ES6+ Vanilla).
* **Justificación:** Cumple con el enfoque de baja fricción móvil. Evitar frameworks (como React o Next.js) reduce el tamaño del bundle, agiliza la velocidad de carga inicial y elimina pasos de compilación complejos, permitiendo que la interacción de registro diario sea fluida y tome menos de los 5 minutos establecidos como límite crítico en el PRD.

#### Backend y API
* **Tecnología:** Supabase Edge Functions (Deno / TypeScript).
* **Justificación:** El MVP requiere integrar un Bot de Mentoría basado en IA. Para cumplir con la restricción de seguridad de no exponer claves de API en el cliente, se utilizará una Edge Function de Supabase como proxy seguro para consultar a la API del modelo de lenguaje. Esto evita la necesidad de configurar e implementar un servidor Node.js/Express completo.

#### Base de datos
* **Tecnología:** Supabase (PostgreSQL).
* **Justificación:** Proporciona persistencia relacional inmediata y segura con una API REST autogenerada. Almacenará los datos de las tres categorías (Académico, Bienestar y Aspiraciones) y el historial de interacción con el bot de IA. Se utiliza el tier gratuito para validar la utilidad del MVP.

#### Inteligencia Artificial (Bot de Mentoría)
* **Tecnología:** Gemini API (modelo `gemini-1.5-flash`).
* **Justificación:** Ofrece respuestas rápidas y de bajo costo para tareas de generación de consejos de motivación y bienestar emocional/académico, ideal para un mentor de bolsillo interactivo.

#### Despliegue e Infraestructura
* **Plataforma:** Vercel (Frontend) y Supabase (Base de datos y Edge Functions).
* **Justificación:** Integración y despliegue continuo (CI/CD) automático desde el repositorio de código. Ambos servicios ofrecen planes gratuitos robustos para la fase de validación inicial.

---

### 2.2 Arquitectura base del sistema

El sistema sigue una arquitectura de SPA (Single Page Application) estática que se comunica directamente con los servicios de Supabase.

```mermaid
graph TD
    Client[Cliente: Mobile Web App - HTML/JS] -->|CRUD directo| SupabaseDB[(Supabase PostgreSQL)]
    Client -->|Consulta Bot + Contexto Emocional| EdgeFunction[Supabase Edge Function: /mentor-chat]
    EdgeFunction -->|Llamada Segura con API Key| GeminiAPI[Gemini API - gemini-1.5-flash]
    GeminiAPI -->|Respuesta de Mentoría| EdgeFunction
    EdgeFunction -->|Consejo / Motivación| Client
    Client -.->|Persistencia Temporal Offline| LocalStorage[(Local Storage)]
```

1. **Persistencia Directa:** El frontend utiliza la librería cliente de Supabase para insertar y leer registros de tareas, bienestar y metas directamente sobre las tablas correspondientes mediante llamadas REST seguras.
2. **Servicio de Mentoría:** El cliente envía el estado emocional/académico actual a la Edge Function de Supabase. Esta función adjunta las instrucciones de rol (System Prompt del mentor), inyecta la clave privada de Gemini (variable de entorno segura) y realiza la petición a Gemini, retornando la respuesta limpia al cliente.
3. **Manejo Offline:** En caso de fallas de red, el cliente puede guardar temporalmente los datos del formulario de registro diario en el `localStorage` del navegador para sincronizarlos al recuperar la conectividad.

---

### 2.3 Restricciones técnicas no negociables

| Identificador | Descripción | Origen (PRD) | Consecuencia si se viola |
|---|---|---|---|
| **RNT-01** | Ninguna credencial, clave de API o secreto (especialmente la de Gemini) debe estar escrita en el código frontend. | Seguridad básica y buenas prácticas. | Exposición de la clave de API y suspensión del servicio por consumos no autorizados. |
| **RNT-02** | Diseño Mobile-First estricto. La interfaz debe estar optimizada para pantallas móviles. | §1.2 Usuario y contexto operativo. | Fricción en el uso diario y abandono del sistema por parte del estudiante. |
| **RNT-03** | Latencia de carga de interfaz menor a 1.5 segundos para la carga del Dashboard y formularios. | §1.6 Criterio de cancelación (< 5 min). | El usuario percibe la app como lenta y el tiempo de registro supera el límite de fricción tolerable. |
| **RNT-04** | El sistema debe funcionar sin un sistema de autenticación de usuarios (sin login). | §1.4 Alcance (WONT - Autenticación). | Se introduce fricción de registro inicial que contradice la simplificación del MVP. |

---

### 2.4 Decisiones de arquitectura registradas (ADRs)

#### ADR-001: Desarrollo con Frontend Vanilla (HTML/JS)
* **Decisión:** Usar HTML5, CSS3 y JavaScript vanilla en lugar de React/Vite o Next.js.
* **Contexto:** El MVP tiene un alcance reducido, sin autenticación de usuarios ni animaciones complejas, y el foco está en la velocidad de acceso móvil.
* **Justificación:** Elimina dependencias, acelera el tiempo de carga y minimiza el tiempo de desarrollo inicial del MVP.
* **Consecuencia:** Menor modularidad en componentes de código, pero máxima agilidad y velocidad de entrega.

#### ADR-002: Identificación de Usuario mediante Device ID
* **Decisión:** Identificar de manera única al usuario en la base de datos usando un `device_id` generado aleatoriamente en el `localStorage` del cliente.
* **Contexto:** Dado que la autenticación es un `WONT`, necesitamos una forma de diferenciar los datos en la base de datos de Supabase si varios usuarios de prueba acceden a la misma aplicación desplegada.
* **Justificación:** Permite la persistencia en la base de datos remota sin requerir registro ni login.
* **Consecuencia:** Si el usuario borra la caché del navegador o usa otro dispositivo, se generará un nuevo `device_id` y no verá su historial anterior. Esto es aceptable para la validación inicial de 14 días.

#### ADR-003: Uso de Supabase Edge Functions para la Integración de IA
* **Decisión:** Implementar una Deno Edge Function en Supabase como puente hacia Gemini API.
* **Contexto:** Es obligatorio ocultar la clave de API de Gemini y no es deseable levantar un servidor web completo (Node.js/Express) sólo para esta tarea.
* **Justificación:** Es una solución serverless integrada con Supabase que mantiene el desarrollo libre de costos y de mantenimiento de infraestructura compleja.
* **Consecuencia:** Requiere el uso del CLI de Supabase para el despliegue de la función, pero centraliza la seguridad de las APIs.

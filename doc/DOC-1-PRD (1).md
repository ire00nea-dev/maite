---
version: 2.0.0
estado: aprobado
doc: DOC-1-PRD
titulo: Product Requirements Document - Mentor Digital 360 (Autogestión Integral)
autor: Orquestador
fecha: 2026-06-23
depende-de: ninguno
habilita: DOC-2-TRD
aprobado: true
---

# DOC-1 — Product Requirements Document (PRD)
## Proyecto: Mentor Digital 360 (Autogestión Integral)

### 1.1 Problema observado
El usuario enfrenta fricción constante debido a la procrastinación, falta de enfoque académico y desequilibrio en su cuidado personal. La distracción recurrente por el uso del celular, sin un propósito claro, incrementa el estrés y limita el crecimiento personal, académico y la planificación de metas a mediano plazo (como viajes).

### 1.2 Usuario y contexto real
- **Perfil:** Estudiante en busca de optimización personal y control de su vida.
- **Contexto operativo:** Uso frecuente de dispositivo móvil. Se requiere una interfaz de baja fricción que convierta el celular de una fuente de distracción a una herramienta de mentoría y gestión.
- **Alternativa actual:** Uso pasivo del dispositivo móvil como distracción sin un sistema estructurado de autogestión y mentoría.

### 1.3 Solución imaginada
"El sistema actúa como un mentor digital que permite al estudiante centralizar su crecimiento personal, integrando la mejora académica, el bienestar físico/mental y la gestión de aspiraciones, para que el usuario tome el control total de su vida mediante hábitos conscientes y apoyo inteligente."

### 1.4 Alcance — MUST · SHOULD · WONT

| Categoría | Funcionalidad / Módulo | Descripción | Justificación desde el Problema |
|---|---|---|---|
| **MUST** | **Dashboard 360** | Interfaz central que muestra tres pilares: Académico, Bienestar y Aspiraciones. | Permite centralizar la visión del crecimiento personal, evitando la dispersión actual. |
| **MUST** | **Bot de Mentoría (IA)** | Módulo de diálogo capaz de recibir estados emocionales o académicos y ofrecer frases de motivación, enfoque o consejos de bienestar. | Ayuda a combatir la procrastinación, reducir el estrés y reenfocar al usuario en tiempo real. |
| **MUST** | **Formulario de Registro Integral** | Entrada única para registrar tareas, estatus físico/mental y progreso de metas. | Interfaz de baja fricción que evita la dispersión y permite registrar datos clave rápidamente. |
| **MUST** | **Base de Datos** | Persistencia de información para las tres categorías y el historial de consejos del bot. | Permite guardar el progreso del usuario y el historial del bot para mantener coherencia en la mentoría. |
| **SHOULD** | **Barra de Progreso Visual** | Indicador gráfico de avance para metas como el ahorro para viajes. | Fomenta la motivación y visualización del progreso a mediano plazo. |
| **SHOULD** | **Sistema de Etiquetas** | Clasificación de tareas en "Prioridad" vs. "Repaso" para mejor gestión académica. | Facilita la toma de decisiones al momento de estudiar, mejorando el enfoque. |
| **WONT** | **Sincronización externa** | Integración con calendarios externos (Google Calendar, etc.). | Complejidad innecesaria para validar la propuesta de valor inicial del MVP. |
| **WONT** | **Sistema de autenticación** | Registro y login de usuarios. | Se asume un entorno local o de usuario único para agilizar la validación del MVP. |
| **WONT** | **Modo oscuro o animaciones avanzadas** | Interfaz visual avanzada. | Descartado para centrarse en la utilidad y en no superar el tiempo de interacción crítico. |
| **WONT** | **Análisis estadístico complejo** | Gráficas e informes avanzados de datos históricos. | No es requerido para la etapa inicial de adopción del hábito de autogestión. |

### 1.5 Criterios de éxito medibles
El MVP se considera exitoso si el usuario logra registrar al menos una tarea (académica) y una actualización de estado (emocional/físico) diariamente durante 14 días consecutivos.

### 1.6 Criterios de cancelación
Si el tiempo de interacción para el registro diario supera los 5 minutos, el sistema se considera ineficiente y debe ser rediseñado o cancelado por generar más fricción que valor.

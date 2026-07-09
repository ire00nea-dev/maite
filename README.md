# Mentor Digital 360 (Autogestión Integral)

Mentor Digital 360 es una aplicación móvil web (SPA) diseñada para centralizar la autogestión de estudiantes. Integra la mejora académica, el bienestar físico/mental y la visualización de metas/aspiraciones a mediano plazo (como viajes).

## 🚀 Stack Tecnológico
* **Frontend:** HTML5 + CSS3 + Vanilla JavaScript (sin frameworks para una carga instantánea y fricción cero).
* **Backend:** Supabase (Base de datos PostgreSQL relacional y Edge Functions para IA).
* **Despliegue:** Vercel (Frontend) y Supabase Cloud (Base de datos y Edge Functions).
* **IA:** API de Gemini (`gemini-1.5-flash`) como bot de mentoría interactivo.

---

## 🛠️ Instrucciones de Configuración y Despliegue

### 1. Inicializar la Base de Datos (Supabase)
1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Ve a la sección **SQL Editor** en tu panel de Supabase.
3. Haz clic en **New query** y copia el contenido completo del archivo [database.sql](database.sql).
4. Presiona **Run** para crear las tablas (`tasks`, `wellbeing_records`, `goals`, `goal_progress`, `chat_messages`), las políticas de seguridad RLS y los triggers de negocio.

### 2. Configurar la Edge Function de Mentoría
1. Instala el CLI de Supabase en tu máquina.
2. Inicia sesión en tu cuenta con `supabase login`.
3. Inicializa el proyecto en tu carpeta con `supabase init`.
4. Crea la función: `supabase functions new mentor-chat`.
5. Reemplaza el código generado en `supabase/functions/mentor-chat/index.ts` con la lógica de integración de Gemini API.
6. Configura tu variable secreta con tu API Key de Gemini:
   ```bash
   supabase secrets set GEMINI_API_KEY=tu_clave_de_api_aqui
   ```
7. Realiza el despliegue de la función a producción:
   ```bash
   supabase functions deploy mentor-chat
   ```

### 3. Conectar el Frontend a Supabase
Abre el archivo [app.js](app.js) y en la constante superior `CONFIG` escribe los datos de conexión correspondientes a tu proyecto de Supabase (los cuales encuentras en **Project Settings -> API**):
```javascript
const CONFIG = {
    SUPABASE_URL: "https://tu-proyecto.supabase.co", 
    SUPABASE_ANON_KEY: "tu-clave-anonima-publica",
    EDGE_FUNCTION_URL: "https://tu-proyecto.supabase.co/functions/v1/mentor-chat"
};
```
*Nota: Si dejas estas credenciales vacías, la aplicación funcionará de forma 100% autónoma en modo **Local Storage**, simulando la base de datos y la mentoría de IA localmente para facilitar las pruebas inmediatas.*

### 4. Desplegar en Vercel
1. Instala Vercel CLI globalmente: `npm install -g vercel` (o súbelo a un repositorio de GitHub y conéctalo en el panel de Vercel).
2. Ejecuta el comando `vercel` en la raíz de este proyecto.
3. Sigue las instrucciones de pantalla para crear el proyecto y desplegarlo.
4. Obtendrás una URL pública activa (ej. `https://mentor-digital-360.vercel.app`).

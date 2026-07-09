// Supabase Edge Function: mentor-chat
// Ruta: supabase/functions/mentor-chat/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Manejo de peticiones preflight CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, current_emotion, current_physical_state } = await req.json()

    // 1. Obtener la API Key de Gemini desde las variables de entorno de Supabase
    const apiKey = Deno.env.get("GEMINI_API_KEY")
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY no está configurada en Supabase Secrets." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    // 2. Definir el prompt de sistema del Mentor Digital
    const systemPrompt = `
      Eres un mentor digital empático, práctico e inteligente para un estudiante universitario.
      Tu propósito es ayudarlo a combatir la procrastinación, mantener el enfoque académico, planificar metas (como viajes/ahorros) y cuidar su bienestar emocional y físico.
      
      Reglas de respuesta:
      - Responde directamente, con tono cercano ("tú"), inspirador pero realista.
      - Sé sumamente conciso: máximo 2 o 3 párrafos cortos orientados a una acción inmediata.
      - Evita divagaciones largas para que el estudiante no pierda tiempo en el móvil.
      
      Contexto de hoy del estudiante:
      - Estado emocional: ${current_emotion || 'neutral'}
      - Estado físico: ${current_physical_state || 'normal'}
    `

    // 3. Consultar la API de Gemini usando el modelo gemini-1.5-flash para respuestas rápidas
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`
    
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [
            { text: systemPrompt },
            { text: `El estudiante te escribe: "${message}"` }
          ]
        }
      ],
      generationConfig: {
        maxOutputTokens: 250,
        temperature: 0.7
      }
    }

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Error de API de Gemini:", errorText)
      throw new Error("Fallo en la comunicación con la API de Gemini.")
    }

    const data = await response.json()
    
    // Extraer el texto generado por Gemini
    const botResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "Estoy aquí para apoyarte hoy. Cuéntame más."

    return new Response(
      JSON.stringify({ response: botResponse.trim() }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )

  } catch (error) {
    console.error("Error en la Edge Function:", error.message)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  }
})

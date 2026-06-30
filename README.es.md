# Vido

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

Vido es una pequeña aplicación personal hecha con Next.js para generar videos cortos con Gemini API y Veo 3.1.

Está pensada para uso local y rápido: pega un prompt o un guion estructurado, añade imágenes de referencia e instrucciones obligatorias si lo necesitas, y genera clips directamente desde el navegador.

## Funciones

- Generación de texto a video con modelos Veo 3.1
- Carga de imágenes de referencia para producto, personaje o estilo
- Detección automática de guiones con líneas de tiempo como `0-10초`
- Detección automática de JSON con un arreglo `scenes`
- Generación secuencial de escenas para guiones largos
- Campo de instrucciones obligatorias aplicado a cada clip
- Vista previa local y descarga de video
- Videos generados guardados en `public/generated`

## Stack Tecnológico

- Next.js App Router
- React
- Gemini API / Veo 3.1
- REST API route para manejar la API key en el servidor

## Primeros Pasos

Instala las dependencias:

```bash
npm install
```

Crea `.env.local`:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Ejecuta el servidor de desarrollo:

```bash
npm run dev
```

Abre la URL local que muestra Next.js. Normalmente es:

```text
http://localhost:3000
```

## Uso

### Prompt Único

Pega una descripción normal del video en el campo de prompt y haz clic en generar.

### Guion por Escenas

Si el prompt contiene varios bloques de tiempo, Vido cambia automáticamente al modo de generación por escenas.

```text
0-10초

La preocupación de una familia que vive lejos

Por la mañana, una madre mira un pastillero sentada sola en la mesa...

10-20초

Consulta de salud hiperpersonalizada

La madre pregunta a un dispositivo de IA sobre un síntoma...
```

### Guion JSON

Vido también detecta JSON que contiene un arreglo `scenes`.

```json
{
  "project_title": "Compañero de cuidado de vida con IA",
  "overall_tone": "Mini documental publicitario cálido",
  "visual_style": "realistic, cinematic, warm",
  "scenes": [
    {
      "timecode": "00:00-00:10",
      "title": "La preocupación de una familia que vive lejos",
      "visual_description": "Una madre mira un pastillero en la mesa.",
      "narration": "La preocupación de la familia que vive lejos crece cada día.",
      "ai_video_prompt": "Warm realistic Korean home, elderly mother at breakfast table..."
    }
  ]
}
```

Cada escena se genera en orden como un clip separado.

## Imágenes de Referencia

Puedes subir hasta 3 imágenes PNG, JPG o WEBP.

Las imágenes se envían a Veo como asset references, por lo que guían el aspecto, producto, personaje o estilo visual sin actuar como un primer fotograma estricto.

## Instrucciones Obligatorias

Usa el campo de instrucciones obligatorias para reglas que deben aplicarse a todos los clips.

Ejemplo:

```text
No generar texto coreano legible dentro del video.
Mantener una iluminación cálida y cinematográfica.
Mantener consistente el aspecto del dispositivo de IA en todas las escenas.
```

## Notas

- La generación con Veo puede tardar.
- Los archivos generados se guardan en `public/generated`.
- Los archivos `.mp4` generados están ignorados por Git.
- Mantén `.env.local` privado. No debe subirse al repositorio.
- La facturación y disponibilidad de modelos dependen de tu proyecto de Gemini API.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```


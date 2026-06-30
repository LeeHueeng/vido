# Vido

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

Vido is a small personal Next.js app for generating short videos with the Gemini API and Veo 3.1.

It is built for quick local use: paste a prompt or a structured scenario, optionally add reference images and forced instructions, then generate clips directly from the browser.

## Features

- Text-to-video generation with Veo 3.1 models
- Reference image upload for asset/style guidance
- Automatic scenario detection from timeline text such as `0-10초`
- Automatic scenario detection from JSON with a `scenes` array
- Sequential scene generation for multi-scene scripts
- Extra forced-instruction field applied to every generated clip
- Local video preview and download
- Generated videos saved under `public/generated`

## Tech Stack

- Next.js App Router
- React
- Gemini API / Veo 3.1
- Plain REST API route for server-side API key handling

## Getting Started

Install dependencies:

```bash
npm install
```

Create `.env.local`:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Run the dev server:

```bash
npm run dev
```

Open the local URL printed by Next.js, usually:

```text
http://localhost:3000
```

## Usage

### Single Prompt

Paste a normal video prompt into the prompt field and click generate.

### Scenario Text

If the prompt contains multiple time blocks, Vido automatically switches to scenario generation.

```text
0-10초

멀리 있는 가족의 걱정

아침, 혼자 식탁에 앉아 약통을 바라보는 어머니...

10-20초

초개인화 건강 상담

어머니가 AI 디바이스에게 건강 증상을 묻는다...
```

### Scenario JSON

Vido also detects JSON that contains a `scenes` array.

```json
{
  "project_title": "AI 라이프 케어 파트너",
  "overall_tone": "따뜻한 광고형 미니 다큐",
  "visual_style": "realistic, cinematic, warm",
  "scenes": [
    {
      "timecode": "00:00-00:10",
      "title": "멀리 있는 가족의 걱정",
      "visual_description": "어머니가 식탁 앞에서 약통을 바라본다.",
      "narration": "멀리 있는 가족의 걱정은 매일 커집니다.",
      "ai_video_prompt": "Warm realistic Korean home, elderly mother at breakfast table..."
    }
  ]
}
```

Each scene is generated in order as a separate clip.

## Reference Images

Upload up to 3 PNG, JPG, or WEBP images.

Reference images are sent to Veo as asset references, so they guide the look, product, character, or visual style rather than acting as a strict first frame.

## Forced Instructions

Use the forced-instruction field for rules that must apply to every clip.

Example:

```text
Do not generate readable Korean text inside the video.
Keep the lighting warm and cinematic.
Make the AI device look consistent across all scenes.
```

## Notes

- Veo generation can take a while.
- Generated files are stored in `public/generated`.
- Generated `.mp4` files are ignored by Git.
- Keep `.env.local` private. It is ignored by Git and should never be committed.
- Billing and model availability depend on your Gemini API project.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```

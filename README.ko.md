# Vido

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

Vido는 Gemini API와 Veo 3.1을 사용해 짧은 영상을 빠르게 생성하는 개인용 Next.js 앱입니다.

일반 프롬프트, 구조화된 시나리오, 참고 이미지, 강제 지시를 입력하면 브라우저에서 바로 영상 클립을 생성하고 확인할 수 있습니다.

## 주요 기능

- Veo 3.1 모델 기반 텍스트-투-비디오 생성
- 제품, 인물, 스타일 참고용 이미지 업로드
- `0-10초` 같은 타임라인 텍스트 자동 인식
- `scenes` 배열이 있는 JSON 시나리오 자동 인식
- 여러 장면을 순서대로 생성
- 모든 클립에 적용되는 강제 지시 입력
- 로컬 영상 미리보기와 다운로드
- 생성 영상은 `public/generated`에 저장

## 기술 스택

- Next.js App Router
- React
- Gemini API / Veo 3.1
- API 키를 서버에서만 사용하는 REST API route

## 시작하기

의존성을 설치합니다.

```bash
npm install
```

`.env.local` 파일을 만듭니다.

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

개발 서버를 실행합니다.

```bash
npm run dev
```

Next.js가 출력한 로컬 주소를 브라우저에서 엽니다. 보통 다음 주소입니다.

```text
http://localhost:3000
```

## 사용 방법

### 단일 프롬프트

프롬프트 입력칸에 원하는 영상 설명을 넣고 생성 버튼을 누릅니다.

### 시나리오 텍스트

프롬프트에 여러 시간 구간이 들어 있으면 Vido가 자동으로 시나리오 생성 모드로 전환합니다.

```text
0-10초

멀리 있는 가족의 걱정

아침, 혼자 식탁에 앉아 약통을 바라보는 어머니...

10-20초

초개인화 건강 상담

어머니가 AI 디바이스에게 건강 증상을 묻는다...
```

### 시나리오 JSON

`scenes` 배열이 있는 JSON도 자동으로 인식합니다.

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

각 장면은 순서대로 별도 클립으로 생성됩니다.

## 참고 이미지

PNG, JPG, WEBP 이미지를 최대 3장까지 업로드할 수 있습니다.

참고 이미지는 엄격한 첫 프레임이 아니라 제품, 캐릭터, 스타일, 분위기를 안내하는 asset reference로 전달됩니다.

## 강제 지시

모든 클립에 반드시 적용해야 하는 규칙은 강제 지시 칸에 적습니다.

예시:

```text
영상 안에 읽을 수 있는 한글 텍스트를 생성하지 말 것.
전체 조명은 따뜻하고 시네마틱하게 유지할 것.
AI 디바이스의 외형은 모든 장면에서 일관되게 유지할 것.
```

## 참고 사항

- Veo 생성에는 시간이 걸릴 수 있습니다.
- 생성된 파일은 `public/generated`에 저장됩니다.
- 생성된 `.mp4` 파일은 Git에 포함되지 않습니다.
- `.env.local`은 비공개로 유지하세요. Git에서 제외되어야 합니다.
- 결제와 모델 사용 가능 여부는 Gemini API 프로젝트 설정에 따라 달라집니다.

## 스크립트

```bash
npm run dev
npm run build
npm run lint
```


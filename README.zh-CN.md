# Vido

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

Vido 是一个轻量的个人 Next.js 应用，用于通过 Gemini API 和 Veo 3.1 快速生成短视频。

你可以输入普通提示词、结构化脚本、参考图片和强制指令，然后直接在浏览器中生成并预览视频片段。

## 功能

- 使用 Veo 3.1 模型进行文本生成视频
- 上传参考图片，用于产品、人物或风格参考
- 自动识别 `0-10초` 这类时间轴文本
- 自动识别包含 `scenes` 数组的 JSON 脚本
- 按顺序生成多场景脚本
- 可为所有片段添加强制指令
- 本地视频预览和下载
- 生成的视频保存到 `public/generated`

## 技术栈

- Next.js App Router
- React
- Gemini API / Veo 3.1
- 使用服务端 REST API route 保护 API key

## 开始使用

安装依赖：

```bash
npm install
```

创建 `.env.local`：

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

启动开发服务器：

```bash
npm run dev
```

打开 Next.js 输出的本地地址，通常是：

```text
http://localhost:3000
```

## 使用方式

### 单条提示词

在提示词输入框中输入普通的视频描述，然后点击生成。

### 时间轴脚本

如果提示词中包含多个时间段，Vido 会自动切换到脚本生成模式。

```text
0-10초

远方家人的担忧

早晨，母亲独自坐在餐桌前，看着药盒...

10-20초

超个性化健康咨询

母亲向 AI 设备询问身体症状...
```

### JSON 脚本

Vido 也会自动识别包含 `scenes` 数组的 JSON。

```json
{
  "project_title": "AI 生活健康护理伙伴",
  "overall_tone": "温暖的广告式迷你纪录片",
  "visual_style": "realistic, cinematic, warm",
  "scenes": [
    {
      "timecode": "00:00-00:10",
      "title": "远方家人的担忧",
      "visual_description": "母亲坐在餐桌前看着药盒。",
      "narration": "远方家人的担忧每天都在增加。",
      "ai_video_prompt": "Warm realistic Korean home, elderly mother at breakfast table..."
    }
  ]
}
```

每个场景会按顺序生成一个独立的视频片段。

## 参考图片

最多可以上传 3 张 PNG、JPG 或 WEBP 图片。

参考图片会作为 asset reference 发送给 Veo，用于指导产品、角色、风格或整体视觉，而不是作为严格的第一帧。

## 强制指令

需要应用到所有片段的规则，可以写在强制指令输入框中。

示例：

```text
不要在视频中生成可读的韩文文本。
整体灯光保持温暖、电影感。
所有场景中的 AI 设备外观必须一致。
```

## 注意事项

- Veo 生成可能需要一些时间。
- 生成文件会保存到 `public/generated`。
- 生成的 `.mp4` 文件不会提交到 Git。
- 请保护 `.env.local`，不要提交到仓库。
- 计费和模型可用性取决于你的 Gemini API 项目设置。

## 脚本

```bash
npm run dev
npm run build
npm run lint
```


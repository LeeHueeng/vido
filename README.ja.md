# Vido

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

Vido は、Gemini API と Veo 3.1 を使って短い動画をすばやく生成するための小さな個人向け Next.js アプリです。

通常のプロンプト、構造化されたシナリオ、参照画像、強制指示を入力すると、ブラウザ上で直接クリップを生成して確認できます。

## 主な機能

- Veo 3.1 モデルによるテキストから動画生成
- 商品、人物、スタイルの参考画像アップロード
- `0-10초` のようなタイムライン形式の自動検出
- `scenes` 配列を含む JSON シナリオの自動検出
- 複数シーンを順番に生成
- すべてのクリップに適用される強制指示フィールド
- ローカルでの動画プレビューとダウンロード
- 生成動画を `public/generated` に保存

## 技術スタック

- Next.js App Router
- React
- Gemini API / Veo 3.1
- API キーをサーバー側だけで扱う REST API route

## セットアップ

依存関係をインストールします。

```bash
npm install
```

`.env.local` を作成します。

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

開発サーバーを起動します。

```bash
npm run dev
```

Next.js が表示するローカル URL を開きます。通常は次の URL です。

```text
http://localhost:3000
```

## 使い方

### 単一プロンプト

プロンプト欄に通常の動画説明を入力し、生成ボタンを押します。

### シナリオテキスト

複数の時間ブロックが含まれている場合、Vido は自動的にシナリオ生成モードに切り替わります。

```text
0-10초

遠くにいる家族の不安

朝、母親が一人で食卓に座り、薬のケースを見つめている...

10-20초

超パーソナライズ健康相談

母親が AI デバイスに健康症状をたずねる...
```

### シナリオ JSON

`scenes` 配列を含む JSON も自動的に検出されます。

```json
{
  "project_title": "AI ライフケアパートナー",
  "overall_tone": "温かい広告風ミニドキュメンタリー",
  "visual_style": "realistic, cinematic, warm",
  "scenes": [
    {
      "timecode": "00:00-00:10",
      "title": "遠くにいる家族の不安",
      "visual_description": "母親が食卓で薬のケースを見つめている。",
      "narration": "離れて暮らす家族の不安は毎日大きくなります。",
      "ai_video_prompt": "Warm realistic Korean home, elderly mother at breakfast table..."
    }
  ]
}
```

各シーンは順番に別々のクリップとして生成されます。

## 参照画像

PNG、JPG、WEBP 画像を最大 3 枚までアップロードできます。

参照画像は厳密な最初のフレームではなく、商品、キャラクター、スタイル、雰囲気を導く asset reference として送信されます。

## 強制指示

すべてのクリップに必ず適用したいルールは、強制指示欄に入力します。

例:

```text
動画内に読める韓国語テキストを生成しないこと。
全体の照明は温かくシネマティックに保つこと。
AI デバイスの見た目をすべてのシーンで一貫させること。
```

## 注意事項

- Veo の生成には時間がかかる場合があります。
- 生成ファイルは `public/generated` に保存されます。
- 生成された `.mp4` ファイルは Git から除外されます。
- `.env.local` は非公開にしてください。Git にコミットしないでください。
- 課金とモデルの利用可否は Gemini API プロジェクト設定に依存します。

## スクリプト

```bash
npm run dev
npm run build
npm run lint
```


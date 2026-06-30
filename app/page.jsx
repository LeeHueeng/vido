"use client";

import { Download, ImagePlus, Loader2, Play, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";

const defaultPrompt =
  "서울의 비 오는 밤거리. 네온사인이 젖은 도로에 반사되고, 카메라는 천천히 앞으로 이동한다. 잔잔한 빗소리와 멀리서 들리는 자동차 소리.";

function buildScenePrompt(scene, index, total) {
  return [
    `전체 광고 영상 중 ${index + 1}/${total}번째 장면입니다.`,
    `시간 구간: ${scene.timeLabel}`,
    "아래 시나리오 블록만 바탕으로 하나의 완성도 높은 광고 영상 클립을 만드세요.",
    "장면, 인물 감정, 제품 화면, 화면 자막, 나레이션 의도를 자연스럽게 반영하세요.",
    "",
    scene.body,
  ].join("\n");
}

function formatJsonValue(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.map(formatJsonValue).filter(Boolean).join("\n");
  }
  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `${key}: ${formatJsonValue(item)}`)
      .join("\n");
  }
  return String(value);
}

function appendLine(lines, label, value) {
  const text = formatJsonValue(value).trim();
  if (text) {
    lines.push(`${label}: ${text}`);
  }
}

function buildGlobalScenarioContext(data) {
  const lines = [];
  appendLine(lines, "프로젝트 제목", data.project_title);
  appendLine(lines, "전체 톤", data.overall_tone);
  appendLine(lines, "영상 스타일", data.visual_style);

  if (Array.isArray(data.main_characters) && data.main_characters.length > 0) {
    lines.push(
      [
        "주요 인물:",
        ...data.main_characters.map((character) => {
          const role = character.role || "인물";
          const description = character.description || "";
          return `- ${role}: ${description}`;
        }),
      ].join("\n"),
    );
  }

  appendLine(lines, "음악 방향", data.music_direction);
  appendLine(lines, "색감 방향", data.color_direction);

  if (Array.isArray(data.production_notes) && data.production_notes.length > 0) {
    lines.push(
      ["제작 주의사항:", ...data.production_notes.map((note) => `- ${note}`)].join(
        "\n",
      ),
    );
  }

  return lines.join("\n");
}

function getJsonSceneTimeLabel(scene, index, sceneDurationSec) {
  if (scene.timecode) return scene.timecode;
  if (scene.time_code) return scene.time_code;
  if (scene.timeLabel) return scene.timeLabel;

  const start = scene.start_sec ?? scene.start ?? scene.from_sec;
  const end = scene.end_sec ?? scene.end ?? scene.to_sec;
  if (start !== undefined && end !== undefined) {
    return `${start}-${end}초`;
  }

  const duration = Number(scene.duration_sec || sceneDurationSec || 8);
  return `${index * duration}-${(index + 1) * duration}초`;
}

function buildJsonSceneBody(data, scene) {
  const globalContext = buildGlobalScenarioContext(data);
  const sceneLines = [];

  appendLine(sceneLines, "장면 제목", scene.title);
  appendLine(sceneLines, "장면 목적", scene.purpose);
  appendLine(sceneLines, "장소", scene.location);
  appendLine(sceneLines, "시간대", scene.time_of_day);
  appendLine(sceneLines, "시각 설명", scene.visual_description);
  appendLine(sceneLines, "문제 상황", scene.pain_point);
  appendLine(sceneLines, "대사", scene.dialogue);
  appendLine(sceneLines, "나레이션", scene.narration);
  appendLine(sceneLines, "자막", scene.subtitle);
  appendLine(sceneLines, "AI 영상 프롬프트", scene.ai_video_prompt);
  appendLine(sceneLines, "카메라 지시", scene.camera_direction);
  appendLine(sceneLines, "사운드 지시", scene.sound_direction);

  return [globalContext, sceneLines.join("\n")].filter(Boolean).join("\n\n");
}

function parseJsonScenario(text) {
  let data;
  try {
    data = JSON.parse(text.trim());
  } catch {
    return [];
  }

  if (!data || !Array.isArray(data.scenes)) {
    return [];
  }

  const cleanScenes = data.scenes
    .map((scene, index) => {
      const timeLabel = getJsonSceneTimeLabel(scene, index, data.scene_duration_sec);
      const title = scene.title || `장면 ${scene.scene_number || index + 1}`;
      const body = buildJsonSceneBody(data, scene);

      return {
        body,
        timeLabel,
        title,
      };
    })
    .filter((scene) => scene.body.trim());

  return cleanScenes.map((scene, index) => ({
    ...scene,
    prompt: buildScenePrompt(scene, index, cleanScenes.length),
  }));
}

function parseTimelineScenario(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const scenes = [];
  let current = null;
  const timePattern = /^\s*(\d+)\s*[–—-]\s*(\d+)\s*초\s*$/;

  for (const line of lines) {
    const match = line.match(timePattern);
    if (match) {
      if (current) {
        scenes.push(current);
      }
      current = {
        start: Number(match[1]),
        end: Number(match[2]),
        timeLabel: `${match[1]}-${match[2]}초`,
        lines: [],
      };
      continue;
    }

    if (current) {
      current.lines.push(line);
    }
  }

  if (current) {
    scenes.push(current);
  }

  const cleanScenes = scenes
    .map((scene) => {
      const body = scene.lines.join("\n").trim();
      const title =
        body
          .split("\n")
          .map((line) => line.trim())
          .find(Boolean) || scene.timeLabel;

      return { ...scene, body, title };
    })
    .filter((scene) => scene.body);

  return cleanScenes.map((scene, index) => ({
    ...scene,
    prompt: buildScenePrompt(scene, index, cleanScenes.length),
  }));
}

function parseScenario(text) {
  const jsonScenes = parseJsonScenario(text);
  if (jsonScenes.length > 0) {
    return jsonScenes;
  }

  return parseTimelineScenario(text);
}

function getStatusLabel(status) {
  if (status === "done") return "완료";
  if (status === "running") return "생성 중";
  if (status === "error") return "실패";
  return "대기";
}

export default function Home() {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [forcedInstructions, setForcedInstructions] = useState("");
  const [generationMode, setGenerationMode] = useState("auto");
  const [model, setModel] = useState("veo-3.1-fast-generate-preview");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [durationSeconds, setDurationSeconds] = useState("8");
  const [resolution, setResolution] = useState("720p");
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [scenarioClips, setScenarioClips] = useState([]);

  const parsedScenes = useMemo(() => parseScenario(prompt), [prompt]);
  const willGenerateScenario =
    generationMode === "scenario" ||
    (generationMode === "auto" && parsedScenes.length > 1);

  const canSubmit = useMemo(
    () => prompt.trim().length > 0 && !isGenerating,
    [prompt, isGenerating],
  );

  function getEffectiveModel() {
    if (imageFiles.length > 0 && model === "veo-3.1-lite-generate-preview") {
      return "veo-3.1-fast-generate-preview";
    }

    return model;
  }

  function buildPromptWithForcedInstructions(nextPrompt) {
    const instructions = forcedInstructions.trim();
    if (!instructions) {
      return nextPrompt;
    }

    return [
      nextPrompt,
      "",
      "반드시 지킬 추가 지시:",
      instructions,
    ].join("\n");
  }

  function handleImageChange(event) {
    const pickedFiles = Array.from(event.target.files || []);
    const slots = Math.max(0, 3 - imageFiles.length);
    const nextFiles = pickedFiles.slice(0, slots);

    event.target.value = "";

    if (!nextFiles.length) {
      setError("참고 이미지는 최대 3장까지 넣을 수 있습니다.");
      return;
    }

    setImageFiles((current) => [...current, ...nextFiles]);
    setImagePreviews((current) => [
      ...current,
      ...nextFiles.map((file) => URL.createObjectURL(file)),
    ]);
    setDurationSeconds("8");
    if (model === "veo-3.1-lite-generate-preview") {
      setModel("veo-3.1-fast-generate-preview");
    }
    setResult(null);
    setError(
      pickedFiles.length > slots ? "참고 이미지는 최대 3장까지 넣을 수 있습니다." : "",
    );
  }

  function removeImage(index) {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setImagePreviews((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function removeAllImages() {
    for (const preview of imagePreviews) {
      URL.revokeObjectURL(preview);
    }
    setImageFiles([]);
    setImagePreviews([]);
  }

  function buildFormData(nextPrompt, nextDurationSeconds) {
    const formData = new FormData();
    formData.append("prompt", buildPromptWithForcedInstructions(nextPrompt));
    formData.append("model", getEffectiveModel());
    formData.append("aspectRatio", aspectRatio);
    formData.append("durationSeconds", nextDurationSeconds);
    formData.append("resolution", resolution);
    for (const imageFile of imageFiles) {
      formData.append("images", imageFile);
    }

    return formData;
  }

  async function requestVideo(nextPrompt, nextDurationSeconds = durationSeconds) {
    const response = await fetch("/api/generate", {
      method: "POST",
      body: buildFormData(nextPrompt, nextDurationSeconds),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "영상 생성에 실패했습니다.");
    }

    return data;
  }

  function updateScenarioClip(index, patch) {
    setScenarioClips((current) =>
      current.map((clip, clipIndex) =>
        clipIndex === index ? { ...clip, ...patch } : clip,
      ),
    );
  }

  async function generateSingleVideo() {
    const data = await requestVideo(prompt, imageFiles.length > 0 ? "8" : durationSeconds);
    setResult(data);
  }

  async function generateScenarioVideos() {
    if (parsedScenes.length === 0) {
      throw new Error("시나리오 시간 구간을 찾지 못했습니다. 예: 0-10초");
    }

    setScenarioClips(
      parsedScenes.map((scene) => ({
        ...scene,
        status: "pending",
      })),
    );

    for (let index = 0; index < parsedScenes.length; index += 1) {
      const scene = parsedScenes[index];
      updateScenarioClip(index, { status: "running" });

      try {
        const data = await requestVideo(scene.prompt, "8");
        updateScenarioClip(index, {
          ...data,
          status: "done",
        });
      } catch (err) {
        updateScenarioClip(index, {
          error: err.message || "영상 생성에 실패했습니다.",
          status: "error",
        });
        throw new Error(`${scene.timeLabel} ${scene.title}: ${err.message}`);
      }
    }
  }

  async function generateVideo(event) {
    event.preventDefault();
    if (!canSubmit) return;

    setIsGenerating(true);
    setError("");
    setResult(null);
    setScenarioClips([]);

    try {
      if (willGenerateScenario) {
        await generateScenarioVideos();
      } else {
        await generateSingleVideo();
      }
    } catch (err) {
      setError(err.message || "알 수 없는 오류가 발생했습니다.");
    } finally {
      setIsGenerating(false);
    }
  }

  function resetPrompt() {
    setPrompt(defaultPrompt);
    setForcedInstructions("");
    removeAllImages();
    setResult(null);
    setScenarioClips([]);
    setError("");
  }

  return (
    <main className="shell">
      <section className="workspace">
        <div className="intro">
          <p className="eyebrow">Gemini API / Veo 3.1</p>
          <h1>Vido</h1>
        </div>

        <form className="tool" onSubmit={generateVideo}>
          <label className="field promptField">
            <span>프롬프트</span>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="만들고 싶은 영상을 설명하세요"
              rows={8}
            />
          </label>

          <label className="field forcedField">
            <span>강제 지시</span>
            <textarea
              value={forcedInstructions}
              onChange={(event) => setForcedInstructions(event.target.value)}
              placeholder="모든 장면에 반드시 적용할 내용"
              rows={4}
            />
          </label>

          <div className="imageInput">
            <label className="uploadBox">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleImageChange}
              />
              <span>
                <ImagePlus size={22} aria-hidden="true" />
                참고 이미지 추가 ({imageFiles.length}/3)
              </span>
            </label>

            {imageFiles.length > 0 && (
              <div className="referenceGrid">
                {imagePreviews.map((preview, index) => (
                  <div className="referenceItem" key={preview}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt={`참고 이미지 ${index + 1}`} />
                    <div className="imageMeta">
                      <strong>{imageFiles[index].name}</strong>
                      <button
                        className="iconButton"
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={`${index + 1}번 참고 이미지 제거`}
                      >
                        <X size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="controls">
            <label className="field">
              <span>방식</span>
              <select
                value={generationMode}
                onChange={(event) => setGenerationMode(event.target.value)}
              >
                <option value="auto">자동</option>
                <option value="single">단일</option>
                <option value="scenario">시나리오</option>
              </select>
            </label>

            <label className="field">
              <span>모델</span>
              <select value={model} onChange={(event) => setModel(event.target.value)}>
                <option value="veo-3.1-fast-generate-preview">Veo 3.1 Fast</option>
                <option value="veo-3.1-generate-preview">Veo 3.1</option>
                <option value="veo-3.1-lite-generate-preview">Veo 3.1 Lite</option>
              </select>
            </label>

            <label className="field">
              <span>비율</span>
              <select
                value={aspectRatio}
                onChange={(event) => setAspectRatio(event.target.value)}
              >
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
              </select>
            </label>

            <label className="field">
              <span>길이</span>
              <select
                value={durationSeconds}
                onChange={(event) => setDurationSeconds(event.target.value)}
                disabled={willGenerateScenario || imageFiles.length > 0}
              >
                <option value="8">8초</option>
                <option value="6">6초</option>
                <option value="4">4초</option>
              </select>
            </label>

            <label className="field">
              <span>해상도</span>
              <select
                value={resolution}
                onChange={(event) => setResolution(event.target.value)}
              >
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="4k">4k</option>
              </select>
            </label>
          </div>

          <div className="actions">
            <button className="secondary" type="button" onClick={resetPrompt}>
              <RotateCcw size={17} aria-hidden="true" />
              초기화
            </button>
            <button className="primary" type="submit" disabled={!canSubmit}>
              {isGenerating ? (
                <Loader2 className="spin" size={18} aria-hidden="true" />
              ) : (
                <Play size={18} aria-hidden="true" />
              )}
              {isGenerating
                ? "생성 중"
                : willGenerateScenario
                  ? `시나리오 생성 (${parsedScenes.length})`
                  : "영상 생성"}
            </button>
          </div>
        </form>

        <section className="output" aria-live="polite">
          {isGenerating && (
            <div className="status">
              <Loader2 className="spin" size={22} aria-hidden="true" />
              <div>
                <strong>Veo가 영상을 만들고 있습니다.</strong>
                <p>
                  {willGenerateScenario
                    ? "장면별로 순서대로 생성하고 있습니다."
                    : "보통 1분 안팎, 길면 몇 분 걸릴 수 있어요."}
                </p>
              </div>
            </div>
          )}

          {error && <p className="error">{error}</p>}

          {result?.videoUrl && (
            <div className="result">
              <video src={result.videoUrl} controls playsInline />
              <div className="resultBar">
                <div>
                  <strong>{result.filename}</strong>
                  <p>{result.operationName}</p>
                </div>
                <a className="download" href={result.videoUrl} download={result.filename}>
                  <Download size={17} aria-hidden="true" />
                  다운로드
                </a>
              </div>
            </div>
          )}

          {scenarioClips.length > 0 && (
            <div className="clipList">
              {scenarioClips.map((clip, index) => (
                <article className="clipItem" key={`${clip.timeLabel}-${index}`}>
                  <div className="clipHeader">
                    <div>
                      <strong>
                        {index + 1}. {clip.timeLabel} · {clip.title}
                      </strong>
                      <p>{getStatusLabel(clip.status)}</p>
                    </div>
                    {clip.videoUrl && (
                      <a className="download" href={clip.videoUrl} download={clip.filename}>
                        <Download size={17} aria-hidden="true" />
                        다운로드
                      </a>
                    )}
                  </div>

                  {clip.videoUrl && <video src={clip.videoUrl} controls playsInline />}
                  {clip.error && <p className="error">{clip.error}</p>}
                </article>
              ))}
            </div>
          )}

          {!isGenerating && !error && !result && scenarioClips.length === 0 && (
            <p className="empty">생성된 영상이 여기에 바로 표시됩니다.</p>
          )}
        </section>
      </section>
    </main>
  );
}

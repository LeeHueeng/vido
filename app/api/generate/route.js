import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const maxDuration = 600;

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const ALLOWED_MODELS = new Set([
  "veo-3.1-generate-preview",
  "veo-3.1-fast-generate-preview",
  "veo-3.1-lite-generate-preview",
]);
const ALLOWED_ASPECT_RATIOS = new Set(["16:9", "9:16"]);
const ALLOWED_DURATIONS = new Set(["4", "6", "8"]);
const ALLOWED_RESOLUTIONS = new Set(["720p", "1080p", "4k"]);
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function json(data, status = 200) {
  return Response.json(data, { status });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeConfig(body) {
  const prompt = String(body.prompt || "").trim();
  const model = ALLOWED_MODELS.has(body.model)
    ? body.model
    : "veo-3.1-fast-generate-preview";
  const aspectRatio = ALLOWED_ASPECT_RATIOS.has(body.aspectRatio)
    ? body.aspectRatio
    : "16:9";
  const resolution = ALLOWED_RESOLUTIONS.has(body.resolution) ? body.resolution : "720p";
  const durationSeconds = ALLOWED_DURATIONS.has(String(body.durationSeconds))
    ? Number(body.durationSeconds)
    : 8;

  return { prompt, model, aspectRatio, resolution, durationSeconds };
}

async function parseApiResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text };
  }
}

function getApiError(data, fallback) {
  return data?.error?.message || data?.message || data?.raw || fallback;
}

async function normalizeReferenceImage(file) {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    return null;
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("이미지는 PNG, JPG, WEBP만 업로드할 수 있습니다.");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("이미지는 10MB 이하만 업로드할 수 있습니다.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  return {
    image: {
      bytesBase64Encoded: buffer.toString("base64"),
      mimeType: file.type,
    },
    referenceType: "asset",
  };
}

async function normalizeReferenceImages(files) {
  const references = [];
  for (const file of files.slice(0, 3)) {
    const reference = await normalizeReferenceImage(file);
    if (reference) {
      references.push(reference);
    }
  }
  return references;
}

async function startGeneration(apiKey, config) {
  const instance = { prompt: config.prompt };
  if (config.referenceImages.length > 0) {
    instance.referenceImages = config.referenceImages;
  }

  const response = await fetch(`${BASE_URL}/models/${config.model}:predictLongRunning`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      instances: [instance],
      parameters: {
        aspectRatio: config.aspectRatio,
        durationSeconds: config.durationSeconds,
        personGeneration: config.referenceImages.length > 0 ? "allow_adult" : "allow_all",
        resolution: config.resolution,
      },
    }),
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "Veo 작업 시작에 실패했습니다."));
  }
  if (!data.name) {
    throw new Error("Veo 작업 이름을 받지 못했습니다.");
  }

  return data.name;
}

async function pollGeneration(apiKey, operationName) {
  const startedAt = Date.now();
  const timeoutMs = 8 * 60 * 1000;

  while (Date.now() - startedAt < timeoutMs) {
    await sleep(10000);

    const response = await fetch(`${BASE_URL}/${operationName}`, {
      headers: { "x-goog-api-key": apiKey },
    });
    const data = await parseApiResponse(response);

    if (!response.ok) {
      throw new Error(getApiError(data, "Veo 작업 상태 확인에 실패했습니다."));
    }

    if (data.done) {
      if (data.error) {
        throw new Error(getApiError(data, "Veo 작업이 실패했습니다."));
      }

      const videoUri =
        data?.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
      if (!videoUri) {
        throw new Error("완료된 작업에서 영상 다운로드 주소를 찾지 못했습니다.");
      }

      return videoUri;
    }
  }

  throw new Error("영상 생성 시간이 너무 오래 걸려 중단했습니다. 잠시 후 다시 시도하세요.");
}

async function downloadVideo(apiKey, videoUri, filename) {
  const response = await fetch(videoUri, {
    headers: { "x-goog-api-key": apiKey },
    redirect: "follow",
  });

  if (!response.ok) {
    const data = await parseApiResponse(response);
    throw new Error(getApiError(data, "생성된 영상 다운로드에 실패했습니다."));
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const outputDir = path.join(process.cwd(), "public", "generated");
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, filename), buffer);
}

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json({ error: ".env.local에 GEMINI_API_KEY를 설정하세요." }, 500);
  }

  try {
    const formData = await request.formData();
    const body = Object.fromEntries(formData);
    const config = normalizeConfig(body);
    config.referenceImages = await normalizeReferenceImages(formData.getAll("images"));

    if (!config.prompt) {
      return json({ error: "프롬프트를 입력하세요." }, 400);
    }

    if (formData.getAll("images").length > 3) {
      return json({ error: "참고 이미지는 최대 3장까지 넣을 수 있습니다." }, 400);
    }

    if (config.referenceImages.length > 0 && config.durationSeconds !== 8) {
      return json({ error: "참고 이미지를 사용할 때는 8초 영상만 지원합니다." }, 400);
    }

    if (
      config.referenceImages.length > 0 &&
      config.model === "veo-3.1-lite-generate-preview"
    ) {
      return json({ error: "참고 이미지는 Veo 3.1 또는 Veo 3.1 Fast에서만 지원합니다." }, 400);
    }

    if (
      (config.resolution === "1080p" || config.resolution === "4k") &&
      config.durationSeconds !== 8
    ) {
      return json({ error: "1080p와 4k는 8초 영상만 지원합니다." }, 400);
    }

    if (config.model === "veo-3.1-lite-generate-preview" && config.resolution === "4k") {
      return json({ error: "Veo 3.1 Lite는 4k를 지원하지 않습니다." }, 400);
    }

    const operationName = await startGeneration(apiKey, config);
    const videoUri = await pollGeneration(apiKey, operationName);
    const filename = `veo-${Date.now()}.mp4`;
    await downloadVideo(apiKey, videoUri, filename);

    return json({
      filename,
      operationName,
      videoUrl: `/generated/${filename}`,
    });
  } catch (error) {
    return json({ error: error.message || "영상 생성 중 오류가 발생했습니다." }, 500);
  }
}

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

type ImageGenerationResponse = {
  data?: Array<{
    url?: string;
    b64_json?: string;
  }>;
};

export function hasAiConfig() {
  return Boolean(process.env.AI_XC_API_KEY);
}

export async function createChatJson<T>(input: {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
}) {
  const apiKey = process.env.AI_XC_API_KEY;
  if (!apiKey) return null;

  const baseUrl = normalizeBaseUrl(process.env.AI_XC_BASE_URL || "https://api.ai-xc.com/v1");
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: input.model || process.env.AI_XC_MODEL || "gpt-5.4",
      messages: input.messages,
      temperature: input.temperature ?? 0.7,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`AI 接口调用失败：${response.status}`);
  }

  const payload = (await response.json()) as ChatCompletionResponse;
  const content = payload.choices?.[0]?.message?.content;
  if (!content) return null;

  return parseJsonContent<T>(content);
}

export async function createPersonaImage(input: { prompt: string }) {
  const apiKey = process.env.AI_XC_API_KEY;
  if (!apiKey) return null;

  const imageUrl =
    process.env.AI_XC_IMAGE_API_URL ||
    `${normalizeBaseUrl(process.env.AI_XC_BASE_URL || "https://api.ai-xc.com/v1")}/images/generations`;

  const response = await fetch(imageUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.AI_XC_IMAGE_MODEL || "gpt-image-1",
      prompt: input.prompt,
      size: process.env.AI_XC_IMAGE_SIZE || "1024x1024",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`人格图生成失败：${response.status}`);
  }

  const payload = (await response.json()) as ImageGenerationResponse;
  const image = payload.data?.[0];
  if (image?.url) return image.url;
  if (image?.b64_json) return `data:image/png;base64,${image.b64_json}`;
  return null;
}

function normalizeBaseUrl(value: string) {
  return value.replace(/\/$/, "");
}

function parseJsonContent<T>(content: string) {
  const clean = content
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(clean) as T;
  } catch {
    const match = clean.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]) as T;
  }
}

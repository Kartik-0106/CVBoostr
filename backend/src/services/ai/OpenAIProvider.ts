import OpenAI from "openai";
import { env } from "../../config/env";
import { AIProvider } from "./AIProvider";

/**
 * Drop-in alternative to ClaudeProvider — the rest of the app depends only on the AIProvider
 * interface, so switching AI_PROVIDER=openai in .env is the only change needed.
 */
export class OpenAIProvider implements AIProvider {
  readonly name = "openai";
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: env.openaiApiKey });
  }

  async complete(params: { system: string; user: string; maxTokens?: number; temperature?: number }) {
    const response = await this.client.chat.completions.create({
      model: env.openaiModel,
      max_tokens: params.maxTokens ?? 4096,
      temperature: params.temperature ?? 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.user },
      ],
    });

    const text = response.choices[0]?.message?.content ?? "";

    return {
      text,
      model: response.model,
      usage: {
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: response.usage?.completion_tokens ?? 0,
      },
    };
  }
}

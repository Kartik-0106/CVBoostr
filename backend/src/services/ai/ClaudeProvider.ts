import Anthropic from "@anthropic-ai/sdk";
import { env } from "../../config/env";
import { AIProvider } from "./AIProvider";

export class ClaudeProvider implements AIProvider {
  readonly name = "claude";
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({ apiKey: env.anthropicApiKey });
  }

  async complete(params: { system: string; user: string; maxTokens?: number; temperature?: number }) {
    const response = await this.client.messages.create({
      model: env.anthropicModel,
      max_tokens: params.maxTokens ?? 4096,
      temperature: params.temperature ?? 0.3,
      system: params.system,
      messages: [{ role: "user", content: params.user }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const text = textBlock && "text" in textBlock ? textBlock.text : "";

    return {
      text,
      model: response.model,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }
}

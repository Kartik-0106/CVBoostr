import { env } from "../../config/env";
import { AIProvider } from "./AIProvider";
import { ClaudeProvider } from "./ClaudeProvider";
import { OpenAIProvider } from "./OpenAIProvider";

let cachedProvider: AIProvider | null = null;

/** Singleton accessor so we don't re-instantiate SDK clients per-request. */
export function getAIProvider(): AIProvider {
  if (cachedProvider) return cachedProvider;
  cachedProvider = env.aiProvider === "openai" ? new OpenAIProvider() : new ClaudeProvider();
  return cachedProvider;
}

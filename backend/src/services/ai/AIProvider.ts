export interface AIProvider {
  /** Provider name for logging/telemetry. */
  readonly name: string;

  /**
   * Sends a system + user prompt pair and returns the raw text response.
   * Callers are responsible for parsing/validating JSON — kept generic here so the same
   * interface works for Claude, OpenAI, or any future provider without JSON-mode quirks
   * leaking into calling code.
   */
  complete(params: {
    system: string;
    user: string;
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ text: string; model: string; usage?: { inputTokens: number; outputTokens: number } }>;
}

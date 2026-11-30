/*
 * The single place where the model and its generation parameters are decided
 * (odd/tasks/browser-llm-demo.md, S2). Changing the demo to another model —
 * or retuning it — happens here and nowhere else.
 *
 * Qwen2.5-0.5B-Instruct-q4f16_1-MLC: Apache-2.0, ~276 MB of weights plus
 * ~6 MB of per-model wasm, fetched from Hugging Face / raw.githubusercontent
 * (CORS open) and cached per origin by the browser's Cache API.
 */

export const MODEL_ID = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';

/**
 * Generation parameters. max_tokens stays low because the corpus and the
 * system prompt demand two-to-four-sentence answers; anything longer from a
 * 0.5B model is drift, not knowledge.
 */
export const GENERATION = {
  temperature: 0.6,
  top_p: 0.95,
  max_tokens: 220,
} as const;

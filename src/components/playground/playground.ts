/*
 * The island's main-thread half (odd/tasks/browser-llm-demo.md, S1–S8).
 *
 * This module is imported by SectionPlayground.astro's bundled <script>, so
 * it is part of the page's initial JavaScript. That is exactly why it never
 * imports @mlc-ai/web-llm at runtime at module scope: the engine import and
 * the Worker construction happen inside the start-button handler, after the
 * visitor has opted in to the ~276 MB download. The `import type` below is
 * erased at build time and costs no bytes.
 *
 * No animation is required for this component: every transition is a plain
 * hidden toggle, so prefers-reduced-motion is respected by construction.
 */

import { systemMessage, type PlaygroundLang } from '../../data/playground-context';
import { GENERATION, MODEL_ID } from './config';

/** The honest states of the section (S8). */
type State =
  | 'idle'
  | 'unsupported'
  | 'downloading'
  | 'loading'
  | 'generating'
  | 'done'
  | 'error';

type ErrorKind = 'device' | 'memory' | 'quota' | 'generic';

type Engine = import('@mlc-ai/web-llm').WebWorkerMLCEngine;

/**
 * Which pieces of the section are visible in which state. The attribution
 * and privacy lines are always server-rendered; this table only drives the
 * stateful apparatus.
 */
const VISIBILITY: Record<State, string[]> = {
  idle: ['[data-start]', '[data-note]'],
  unsupported: ['[data-unsupported]'],
  downloading: ['[data-progress]'],
  loading: ['[data-progress]', '[data-loading]'],
  generating: ['[data-form]', '[data-output]', '[data-status]', '[data-contextnote]'],
  done: ['[data-form]', '[data-output]', '[data-timings]', '[data-contextnote]'],
  error: ['[data-start]', '[data-note]', '[data-error]', '[data-contextnote]'],
};

/** The stateful apparatus, narrowed to non-null by the guard in initPlayground. */
interface Parts {
  root: HTMLElement;
  lang: PlaygroundLang;
  start: HTMLButtonElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  ask: HTMLButtonElement;
  stop: HTMLButtonElement;
  output: HTMLElement;
  status: HTMLElement;
  errorBlock: HTMLElement | null;
  errorDetail: HTMLElement | null;
  progressPct: HTMLElement | null;
  progressBar: HTMLElement | null;
  progressText: HTMLElement | null;
  timingsFirst: HTMLElement | null;
  timingsTps: HTMLElement | null;
}

export function initPlayground(root: HTMLElement, lang: PlaygroundLang): void {
  const start = root.querySelector<HTMLButtonElement>('[data-start]');
  const form = root.querySelector<HTMLFormElement>('[data-form]');
  const input = root.querySelector<HTMLInputElement>('[data-input]');
  const ask = root.querySelector<HTMLButtonElement>('[data-ask]');
  const stop = root.querySelector<HTMLButtonElement>('[data-stop]');
  const output = root.querySelector<HTMLElement>('[data-output]');
  const status = root.querySelector<HTMLElement>('[data-status]');

  if (!start || !form || !input || !ask || !stop || !output || !status) return;

  wire({
    root,
    lang,
    start,
    form,
    input,
    ask,
    stop,
    output,
    status,
    errorBlock: root.querySelector<HTMLElement>('[data-error]'),
    errorDetail: root.querySelector<HTMLElement>('[data-error-detail]'),
    progressPct: root.querySelector<HTMLElement>('[data-progress-pct]'),
    progressBar: root.querySelector<HTMLElement>('[data-progress-bar]'),
    progressText: root.querySelector<HTMLElement>('[data-progress-text]'),
    timingsFirst: root.querySelector<HTMLElement>('[data-timing-first]'),
    timingsTps: root.querySelector<HTMLElement>('[data-timing-tps]'),
  });
}

function wire(parts: Parts): void {
  const { root, lang, start, form, input, ask, stop, output, status } = parts;

  const locale = lang === 'es' ? 'es-MX' : 'en-US';
  const number = (value: number, digits = 1) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);

  let state: State = 'idle';
  let engine: Engine | null = null;
  let generating = false;

  function setState(next: State): void {
    state = next;
    // Visibility is decided per element from the CURRENT state's list. The
    // naive per-state loop would toggle elements that appear in several
    // lists twice (e.g. [data-start] in idle and error) and the last entry
    // in the map would silently win.
    const current = VISIBILITY[state];
    for (const selector of new Set(Object.values(VISIBILITY).flat())) {
      root.querySelector(selector)?.toggleAttribute('hidden', !current.includes(selector));
    }
    // The two form actions swap on the generating edge; the input follows.
    const active = state === 'generating';
    stop.toggleAttribute('hidden', !active);
    ask.toggleAttribute('hidden', active);
    input.disabled = active;
    if (active) status.setAttribute('aria-busy', 'true');
    else status.removeAttribute('aria-busy');
  }

  function showError(kind: ErrorKind, detail: string): void {
    const messages: Record<ErrorKind, string> = {
      device: root.getAttribute('data-error-device') ?? '',
      memory: root.getAttribute('data-error-memory') ?? '',
      quota: root.getAttribute('data-error-quota') ?? '',
      generic: root.getAttribute('data-error-generic') ?? '',
    };
    const line = parts.errorBlock?.querySelector('[data-error-message]');
    if (line) line.textContent = messages[kind];
    if (parts.errorDetail) parts.errorDetail.textContent = detail;
    setState('error');
  }

  function classifyError(error: unknown): ErrorKind {
    const message = error instanceof Error ? `${error.name} ${error.message}` : String(error);
    if (/device lost|device-lost|GPUDeviceLost/i.test(message)) return 'device';
    if (/out of memory|\bOOM\b/i.test(message)) return 'memory';
    if (/quota/i.test(message)) return 'quota';
    return 'generic';
  }

  function onProgress(report: { progress: number; text: string }): void {
    const pct = Math.min(100, Math.round(report.progress * 100));
    if (parts.progressPct) parts.progressPct.textContent = `${number(pct, 0)}%`;
    if (parts.progressBar) parts.progressBar.style.transform = `scaleX(${report.progress})`;
    if (parts.progressText) parts.progressText.textContent = report.text;
    // Once the weights are fetched the remaining work (wasm, shaders) has no
    // meaningful percentage; the honest label is "loading", not a longer bar.
    if (report.progress >= 1 && state === 'downloading') setState('loading');
  }

  function engineReady(): void {
    // The form takes over from the start button; the engine stays warm for
    // every later question.
    // 'done' shows the form and hides the start button and status line.
    setState('done');
    start.setAttribute('hidden', '');
  }

  async function startEngine(): Promise<void> {
    if (engine) return;
    setState('downloading');
    try {
      // The only web-llm import on the main thread — inside the click
      // handler, so nothing of the engine is on the page by default (S1).
      const webllm = await import('@mlc-ai/web-llm');
      const worker = new Worker(new URL('./engine.worker.ts', import.meta.url), {
        type: 'module',
      });
      engine = await webllm.CreateWebWorkerMLCEngine(worker, MODEL_ID, {
        initProgressCallback: onProgress,
      });
      engineReady();
    } catch (error) {
      showError(classifyError(error), error instanceof Error ? error.message : String(error));
    }
  }

  async function generate(question: string): Promise<void> {
    if (!engine || generating) return;
    generating = true;
    setState('generating');
    output.textContent = '';
    if (parts.timingsFirst) parts.timingsFirst.textContent = '';
    if (parts.timingsTps) parts.timingsTps.textContent = '';

    const startedAt = performance.now();
    let firstTokenAt: number | null = null;
    let tokens = 0;

    try {
      const stream = await engine.chat.completions.create({
        messages: [
          { role: 'system', content: systemMessage(lang) },
          { role: 'user', content: question },
        ],
        stream: true,
        stream_options: { include_usage: true },
        temperature: GENERATION.temperature,
        top_p: GENERATION.top_p,
        max_tokens: GENERATION.max_tokens,
      });

      for await (const chunk of stream) {
        const delta = chunk.choices?.[0]?.delta?.content ?? '';
        if (delta) {
          if (firstTokenAt === null) firstTokenAt = performance.now();
          tokens += 1;
          output.textContent += delta;
        }
        // The final chunk carries usage; that is when the timings are facts.
        if (chunk.usage?.completion_tokens != null && firstTokenAt !== null) {
          if (parts.timingsFirst) {
            parts.timingsFirst.textContent = number((firstTokenAt - startedAt) / 1000, 2);
          }
          const decodeSeconds = (performance.now() - firstTokenAt) / 1000;
          if (parts.timingsTps && decodeSeconds > 0) {
            parts.timingsTps.textContent = number(tokens / decodeSeconds, 1);
          }
        }
      }
      setState('done');
    } catch (error) {
      // An interrupted generation ends the stream normally; anything thrown
      // here is a real failure (device lost, out of memory, quota).
      showError(classifyError(error), error instanceof Error ? error.message : String(error));
    } finally {
      generating = false;
    }
  }

  start.addEventListener('click', () => {
    void startEngine();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    void generate(question);
  });

  stop.addEventListener('click', () => {
    void engine?.interruptGenerate();
  });

  // Feature detection happens before anything is offered (S4). Without
  // navigator.gpu the explanation renders and no active button exists.
  if (!('gpu' in navigator)) {
    setState('unsupported');
    return;
  }
  setState('idle');
}

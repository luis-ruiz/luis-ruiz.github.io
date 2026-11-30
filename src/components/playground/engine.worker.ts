/*
 * The engine thread (odd/tasks/browser-llm-demo.md, S5). All of
 * @mlc-ai/web-llm lives on this side of the boundary: the model download,
 * the wasm, the GPU work. The main thread only talks to this worker through
 * `CreateWebWorkerMLCEngine`, so the UI never freezes and never imports the
 * engine until the visitor asks for it.
 *
 * Vite emits this file as its own chunk (it is constructed with
 * `new Worker(new URL('./engine.worker.ts', import.meta.url), { type: 'module' })`
 * from playground.ts, inside the click handler) and it is fetched only when
 * that construction runs.
 */
import { WebWorkerMLCEngineHandler } from '@mlc-ai/web-llm';

const handler = new WebWorkerMLCEngineHandler();

/*
 * The handler speaks the engine's own message protocol on this channel;
 * injecting extra custom messages here breaks the client on the main
 * thread (it rejects unknown kinds). Download progress therefore travels
 * inside the protocol: the main thread passes an `initProgressCallback`
 * to `CreateWebWorkerMLCEngine`, which the handler's engine invokes.
 */

self.onmessage = (event: MessageEvent) => {
  handler.onmessage(event);
};

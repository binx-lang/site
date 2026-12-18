// The BinX playground worker: loads the BinX front end and interpreter
// (compiled from the compiler's own Rust source to WebAssembly) and answers
// check / complete / format / run requests. A run streams its output in small steps, so
// the page stays responsive; the page stops a run by ending the worker.

let wasm = null;
const enc = new TextEncoder();
const dec = new TextDecoder();

async function load() {
  if (wasm) return wasm;
  const res = await fetch("/playground/binx.wasm");
  const { instance } = await WebAssembly.instantiateStreaming(res, {
    env: { binx_now: () => performance.now(), binx_wall: () => Date.now() },
  });
  wasm = instance.exports;
  return wasm;
}

// Calls `fn(ptr, len, ...more)` with `text` in wasm memory; returns the JSON
// result.
function call(fn, text, ...more) {
  const bytes = enc.encode(text ?? "");
  const ptr = wasm.binx_alloc(bytes.length);
  new Uint8Array(wasm.memory.buffer, ptr, bytes.length).set(bytes);
  const out = fn(ptr, bytes.length, ...more);
  wasm.binx_free(ptr, bytes.length);
  return result(out);
}

function result(ptr) {
  const len = wasm.binx_result_len();
  return JSON.parse(dec.decode(new Uint8Array(wasm.memory.buffer, ptr, len)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(id, source) {
  const start = call(wasm.binx_run_start, source);
  if (!start.ok) {
    postMessage({ id, type: "run-error", diagnostics: start.diagnostics });
    return;
  }
  const t0 = performance.now();
  for (;;) {
    const r = result(wasm.binx_run_step(300000));
    if (r.out || r.err) postMessage({ id, type: "output", out: r.out, err: r.err });
    if (r.state === "done") {
      postMessage({ id, type: "done", code: r.code, ms: Math.round(performance.now() - t0) });
      return;
    }
    // Let messages through between steps; really wait while every process sleeps.
    await sleep(r.state === "idle" ? Math.min(r.wait, 1000) : 0);
  }
}

onmessage = async (e) => {
  const { id, type, source, at } = e.data;
  try {
    await load();
    if (type === "check") postMessage({ id, type: "check", ...call(wasm.binx_check, source) });
    else if (type === "complete") postMessage({ id, type: "complete", ...call(wasm.binx_complete, source, at) });
    else if (type === "format") postMessage({ id, type: "format", ...call(wasm.binx_format, source) });
    else if (type === "run") await run(id, source);
  } catch (err) {
    postMessage({ id, type: "crash", message: String(err && err.message ? err.message : err) });
  }
};

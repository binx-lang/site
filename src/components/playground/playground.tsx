"use client";

import { autocompletion, completionKeymap, type Completion, type CompletionContext } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, indentOnInput, indentUnit, syntaxTree } from "@codemirror/language";
import { linter, lintGutter, type Diagnostic } from "@codemirror/lint";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { AlignLeft, Check, ChevronDown, Copy, Loader2, Play, Square, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { binxHighlight, binxLanguage } from "@/components/playground/binx-language";
import { did } from "@/lib/statistics";
import { cn } from "@/lib/utils";

export interface PlaygroundExample {
  id: string;
  title: string;
  group: string;
  source: string;
  /** Milliseconds this example takes built natively, when measured. */
  native?: number;
}

interface BxDiag {
  kind: "error" | "unused";
  from: number;
  to: number;
  line: number;
  col: number;
  message: string;
  help: string | null;
  rendered: string;
}

type Line = { stream: "out" | "err" | "info"; text: string };

/** A long-lived worker for checking and formatting (fast; one request at a time). */
function useCheckWorker() {
  const ref = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, (v: unknown) => void>());
  const seq = useRef(0);
  useEffect(() => {
    const w = new Worker("/playground/worker.js");
    w.onmessage = (e) => {
      const done = pending.current.get(e.data.id);
      pending.current.delete(e.data.id);
      done?.(e.data);
    };
    ref.current = w;
    return () => w.terminate();
  }, []);
  return useCallback(<T,>(type: "check" | "format" | "complete", source: string, at?: number) => {
    return new Promise<T>((resolve) => {
      const id = ++seq.current;
      pending.current.set(id, resolve as (v: unknown) => void);
      ref.current?.postMessage({ id, type, source, at });
    });
  }, []);
}

/** What the compiler suggests (LSP CompletionItemKind) as CodeMirror's icon names. */
const KIND: Record<number, string> = { 2: "method", 3: "function", 5: "property", 6: "variable", 9: "namespace", 12: "text", 14: "keyword", 20: "enum", 22: "class" };

// `text`: what fits there and comes first (an expected enum's cases), with the
// text it writes in place of what starts at `at`.
type BxItem = { label: string; kind: number; detail: string; text?: string; at?: number };
type BxCompletions = { from: number; items: BxItem[] };

const editorTheme = EditorView.theme({
  "&": { height: "100%", fontSize: "13.5px", backgroundColor: "transparent", color: "var(--foreground)" },
  ".cm-scroller": { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", lineHeight: "1.65" },
  ".cm-content": { padding: "14px 0", caretColor: "var(--foreground)" },
  ".cm-gutters": { backgroundColor: "transparent", border: "none", color: "var(--muted-foreground)" },
  ".cm-activeLine": { backgroundColor: "color-mix(in oklab, var(--muted) 55%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--foreground)" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": {
    backgroundColor: "color-mix(in oklab, var(--brand) 22%, transparent) !important",
  },
  ".cm-cursor": { borderLeftColor: "var(--foreground)" },
  "&.cm-focused": { outline: "none" },
  ".cm-tooltip": { backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--popover-foreground)" },
  ".cm-diagnostic": { fontFamily: "var(--font-sans)", fontSize: "13px", padding: "6px 10px" },
  ".cm-lintRange-error": { backgroundImage: "none", textDecoration: "underline wavy var(--danger)", textUnderlineOffset: "3px" },
  ".cm-lintRange-warning": { backgroundImage: "none", textDecoration: "underline wavy var(--warning)", textUnderlineOffset: "3px" },
});

export function Playground({ examples, initial }: { examples: PlaygroundExample[]; initial: string }) {
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const runner = useRef<Worker | null>(null);
  const ask = useCheckWorker();
  const askRef = useRef(ask);
  const [exampleId, setExampleId] = useState(initial);
  const [lines, setLines] = useState<Line[]>([]);
  const [running, setRunning] = useState(false);

  // ⌘↵ / Ctrl+↵ runs from anywhere on the page, not only inside the editor (which handles it itself).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.defaultPrevented) return;
      e.preventDefault();
      document.getElementById("pg-run")?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Counts runs: each one remounts the output's border sweep, so it plays on every click.
  const [runs, setRuns] = useState(0);
  const outBox = useRef<HTMLElement>(null);

  // One ray of colour leaves Run, flies into the output's top-left corner and circles the box, as a single stroke.
  const launch = useCallback(() => {
    const from = document.getElementById("pg-run");
    const to = outBox.current;
    if (!from || !to || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRuns((n) => n + 1);
      return;
    }
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const r = 16;
    const [L, T, R, B] = [b.left + 1, b.top + 1, b.right - 1, b.bottom - 1];
    const d = [
      `M ${a.left + a.width / 2} ${a.top + a.height / 2}`,
      `L ${L} ${T + r}`,
      `A ${r} ${r} 0 0 1 ${L + r} ${T}`,
      `L ${R - r} ${T}`,
      `A ${r} ${r} 0 0 1 ${R} ${T + r}`,
      `L ${R} ${B - r}`,
      `A ${r} ${r} 0 0 1 ${R - r} ${B}`,
      `L ${L + r} ${B}`,
      `A ${r} ${r} 0 0 1 ${L} ${B - r}`,
      `L ${L} ${T + r}`,
      // Past the corner it came in by, so it fades out while still moving instead of stopping there.
      `A ${r} ${r} 0 0 1 ${L + r} ${T}`,
      `L ${Math.min(L + r + 220, R - r)} ${T}`,
    ].join(" ");
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pg-run-ray");
    svg.setAttribute("aria-hidden", "true");
    // A tail of colours, longest first: every stroke shares the same head, so together they are one ray.
    const parts: [string, number][] = [
      ["var(--brand)", 170],
      ["oklch(0.72 0.15 200)", 120],
      ["oklch(0.68 0.2 320)", 75],
      ["oklch(0.8 0.15 75)", 30],
    ];
    const paths = parts.map(([colour]) => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("stroke", colour);
      svg.appendChild(path);
      return path;
    });
    document.body.appendChild(svg);
    const total = paths[0].getTotalLength();
    const end = total;
    const timing = { duration: 420, easing: "cubic-bezier(0.35, 0, 0.6, 1)", fill: "forwards" as const };
    paths.forEach((path, i) => {
      const seg = parts[i][1];
      path.style.strokeDasharray = `${seg} ${end + seg}`;
      path.animate(
        [
          { strokeDashoffset: seg, opacity: 1 },
          { opacity: 1, offset: 0.72 },
          { strokeDashoffset: seg - end, opacity: 0 },
        ],
        timing,
      );
    });
    from.animate(
      [{ filter: "none" }, { filter: "saturate(1.6) brightness(1.2)", boxShadow: "0 0 16px 3px oklch(0.72 0.15 200 / 0.6)" }, { filter: "none" }],
      { duration: 160, easing: "ease-out" },
    );
    window.setTimeout(() => svg.remove(), 460);
  }, []);
  const [status, setStatus] = useState<string | null>(null);
  const [diags, setDiags] = useState<BxDiag[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    askRef.current = ask;
  }, [ask]);

  const sourceFor = useCallback(
    (id: string) => {
      if (id === "shared" && typeof window !== "undefined" && window.location.hash.startsWith("#code=")) {
        try {
          return decodeURIComponent(escape(atob(window.location.hash.slice(6))));
        } catch {
          /* fall through to an example */
        }
      }
      return (examples.find((e) => e.id === id) ?? examples[0]).source;
    },
    [examples],
  );

  // The editor (created once).
  useEffect(() => {
    if (!host.current) return;
    const check = linter(
      async (v) => {
        const src = v.state.doc.toString();
        const r = await askRef.current<{ diagnostics: BxDiag[] }>("check", src);
        setDiags(r.diagnostics);
        return r.diagnostics.map(
          (d): Diagnostic => ({
            from: Math.min(d.from, v.state.doc.length),
            to: Math.min(Math.max(d.to, d.from + 1), v.state.doc.length),
            severity: d.kind === "unused" ? "warning" : "error",
            message: d.help ? `${d.message}\n${d.help}` : d.message,
          }),
        );
      },
      { delay: 250 },
    );
    // Completion: the same suggestions the language server gives editors
    // (the compiler's own code, in the worker), from the last version that
    // compiled. Not in comments; inside text only where the compiler knows
    // the values (`time.zone("`).
    const complete = async (ctx: CompletionContext) => {
      const tok = syntaxTree(ctx.state).resolveInner(ctx.pos, -1);
      if (tok.name === "comment") return null;
      // Inside text that isn't closed yet (not just after its closing quote).
      const closed = ctx.pos - tok.from > 1 && ctx.state.sliceDoc(ctx.pos - 1, ctx.pos) === '"';
      const inText = tok.name === "string" && !closed;
      const word = ctx.matchBefore(/[A-Za-z_][A-Za-z0-9_]*/);
      const afterDot = ctx.matchBefore(/\.[A-Za-z0-9_]*/) !== null;
      if (!inText && !word && !afterDot && !ctx.explicit) return null;
      const r = await askRef.current<BxCompletions>("complete", ctx.state.doc.toString(), ctx.pos);
      if (ctx.aborted || r.items.length === 0) return null;
      const options: Completion[] = r.items.map((i, n) => ({
        label: i.label,
        type: KIND[i.kind] ?? "text",
        detail: i.detail || undefined,
        boost: i.text !== undefined ? Math.max(99 - n, 1) : i.kind === 14 ? -1 : 0,
        apply:
          i.text === undefined
            ? undefined
            : (view: EditorView, _c: Completion, _from: number, to: number) => {
                const from = Math.min(i.at ?? to, to);
                const text = i.text ?? "";
                view.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
              },
      }));
      return { from: Math.min(r.from, ctx.pos), options, validFor: inText ? /^[A-Za-z0-9_/+-]*$/ : /^[A-Za-z0-9_]*$/ };
    };
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: sourceFor(initial),
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          indentUnit.of("  "),
          EditorState.tabSize.of(2),
          binxLanguage,
          binxHighlight,
          check,
          lintGutter(),
          autocompletion({ override: [complete], icons: true }),
          editorTheme,
          keymap.of([
            { key: "Mod-Enter", run: () => (document.getElementById("pg-run")?.click(), true) },
            { key: "Shift-Alt-f", run: () => (document.getElementById("pg-format")?.click(), true) },
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // Created once; examples switch by replacing the document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stop = useCallback((note?: string) => {
    runner.current?.terminate();
    runner.current = null;
    setRunning(false);
    if (note) setStatus(note);
  }, []);

  useEffect(() => () => runner.current?.terminate(), []);

  const run = useCallback(() => {
    const v = view.current;
    if (!v) return;
    runner.current?.terminate();
    setLines([]);
    setStatus(null);
    launch();
    setRunning(true);
    did("run_code");
    const w = new Worker("/playground/worker.js");
    runner.current = w;
    let total = 0;
    // The native time applies only while the example is unchanged.
    const source = v.state.doc.toString();
    const ex = examples.find((x) => x.id === exampleId);
    const native = ex?.native !== undefined && ex.source === source ? ex.native : undefined;
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === "output") {
        total += (m.out?.length ?? 0) + (m.err?.length ?? 0);
        // Keep the page responsive with programs that print forever.
        if (total > 2_000_000) {
          stop("Stopped: the program printed more than 2 MB.");
          return;
        }
        setLines((ls) => {
          const next = [...ls];
          if (m.out) next.push({ stream: "out", text: m.out });
          if (m.err) next.push({ stream: "err", text: m.err });
          return next;
        });
      } else if (m.type === "run-error") {
        setLines(m.diagnostics.map((d: BxDiag) => ({ stream: "err", text: d.rendered })));
        setStatus("Didn't compile: fix the errors above (they're underlined in the editor).");
        stop();
      } else if (m.type === "done") {
        if (m.code !== 0) {
          setStatus(`Stopped with exit code ${m.code} after ${m.ms} ms.`);
        } else if (native !== undefined) {
          const times = Math.max(1, Math.round(m.ms / native));
          setStatus(
            `Finished in ${m.ms} ms in your browser's interpreter. Built natively with binx build, it takes ${native} ms on a MacBook: about ${times}× faster.`,
          );
        } else {
          setStatus(`Finished in ${m.ms} ms.`);
        }
        stop();
      } else if (m.type === "crash") {
        setStatus(`The playground failed: ${m.message}`);
        stop();
      }
    };
    w.postMessage({ id: 1, type: "run", source });
  }, [stop, examples, exampleId, launch]);

  const format = useCallback(async () => {
    const v = view.current;
    if (!v) return;
    const src = v.state.doc.toString();
    const r = await ask<{ ok: boolean; text?: string; diagnostics?: BxDiag[] }>("format", src);
    if (r.ok && r.text !== undefined && r.text !== src) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: r.text } });
    } else if (!r.ok) {
      setStatus("Can't format: the code has a syntax error.");
    }
  }, [ask]);

  const loadExample = (id: string) => {
    setExampleId(id);
    stop();
    setLines([]);
    setStatus(null);
    const v = view.current;
    if (v) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: sourceFor(id) } });
    router.replace(`/playground?example=${id}`, { scroll: false });
  };

  const share = async () => {
    const v = view.current;
    if (!v) return;
    const code = btoa(unescape(encodeURIComponent(v.state.doc.toString())));
    const url = `${window.location.origin}/playground?example=shared#code=${code}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // The bug form with where it happens, this code and what it printed
  // (GitHub fills form fields from the link; long text is cut to keep the
  // link short enough for browsers).
  const reportBug = () => {
    const v = view.current;
    if (!v) return;
    const cut = (t: string, n: number) => (t.length > n ? t.slice(0, n) + "\n…" : t);
    const out = lines.map((l) => l.text).join("");
    const q = new URLSearchParams({
      template: "bug_report.yml",
      version: "the playground at binx-lang.org",
      report: `- where: the playground at ${window.location.origin}/playground\n- browser: ${navigator.userAgent}`,
      program: cut(v.state.doc.toString(), 3000),
      output: cut(out, 1500),
    });
    window.open(`https://github.com/binx-lang/compiler/issues/new?${q.toString()}`, "_blank", "noopener");
  };

  const errors = diags.filter((d) => d.kind === "error").length;
  const unused = diags.length - errors;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
      <section className="bg-code flex min-h-[26rem] min-w-0 flex-[1.25] flex-col overflow-hidden rounded-2xl border">
        <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
          {/* The browser's own arrow sits against the edge: a chevron of ours, 12px in. */}
          <span className="relative inline-flex">
            <select
              aria-label="Example"
              value={examples.some((e) => e.id === exampleId) ? exampleId : ""}
              onChange={(e) => loadExample(e.target.value)}
              className="bg-background h-8 max-w-56 appearance-none truncate rounded-lg border ps-2.5 pe-9 text-sm"
            >
              {!examples.some((e) => e.id === exampleId) && <option value="">Your code</option>}
              {[...new Set(examples.map((e) => e.group))].map((g) => (
                <optgroup key={g} label={g}>
                  {examples
                    .filter((e) => e.group === g)
                    .map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown className="text-muted-foreground pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" aria-hidden="true" />
          </span>
          <span className="text-muted-foreground ms-1 hidden font-mono text-xs sm:inline">main.bx</span>
          <span className="ms-auto flex items-center gap-1.5">
            <button
              id="pg-format"
              onClick={format}
              title="Format (Shift+Alt+F)"
              className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm"
            >
              <AlignLeft className="size-4" /> <span className="hidden sm:inline">Format</span>
            </button>
            <button
              onClick={share}
              title="Copy a link to this code"
              className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex h-8 justify-center sm:min-w-[5.75rem] items-center gap-1.5 rounded-lg px-2.5 text-sm"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} <span className="hidden sm:inline">{copied ? "Copied" : "Share"}</span>
            </button>
            {running ? (
              <button
                onClick={() => stop("Stopped.")}
                className="bg-danger inline-flex min-w-[5rem] justify-center h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-white"
              >
                <Square className="size-3.5 fill-current" /> Stop
              </button>
            ) : (
              <button
                id="pg-run"
                onClick={run}
                title="Run (⌘↵)"
                className="bg-primary text-primary-foreground inline-flex min-w-[5rem] justify-center h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium"
              >
                <Play className="size-3.5 fill-current" /> Run
              </button>
            )}
          </span>
        </div>
        <div ref={host} className="min-h-0 flex-1 overflow-auto" />
        <div className="text-muted-foreground flex items-center gap-3 border-t px-3 py-1.5 text-xs">
          {errors > 0 ? (
            <span className="text-danger inline-flex items-center gap-1">
              <TriangleAlert className="size-3.5" /> {errors} error{errors > 1 ? "s" : ""}
            </span>
          ) : unused > 0 ? (
            <span className="text-warning inline-flex items-center gap-1">
              <TriangleAlert className="size-3.5" /> {unused} unused (an error when you run it)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Check className="size-3.5" /> No problems
            </span>
          )}
          <span className="ms-auto">
            <kbd className="font-mono">⌘↵</kbd> run · <kbd className="font-mono">⇧⌥F</kbd> format ·{" "}
            <button onClick={reportBug} title="Open a bug report on GitHub with this code and its output" className="hover:text-foreground underline-offset-2 hover:underline">
              Report a bug
            </button>
          </span>
        </div>
      </section>

      <section ref={outBox} className="relative flex min-h-[18rem] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border">
        {runs > 0 && <span key={runs} className="pg-run-glow" aria-hidden="true" />}
        <div className="flex items-center gap-2 border-b px-4 py-2.5 text-sm font-medium">
          Output
          {running && <Loader2 className="text-muted-foreground size-3.5 animate-spin" />}
        </div>
        <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap">
          {lines.length === 0 && !running && !status && <span className="text-muted-foreground">Press Run to compile and run the program in your browser.</span>}
          {lines.map((l, i) => (
            <span key={i} className={cn(l.stream === "err" && "text-danger")}>
              {l.text}
            </span>
          ))}
        </pre>
        {status && <p className="text-muted-foreground border-t px-4 py-2 text-xs">{status}</p>}
      </section>
    </div>
  );
}

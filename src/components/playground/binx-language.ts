import { HighlightStyle, StreamLanguage, syntaxHighlighting, type StreamParser } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

/**
 * BinX for CodeMirror: a small stream tokenizer that matches the TextMate grammar the docs use
 * (editors/binx-grammar), so code looks the same in the editor and on the docs pages.
 */

const KEYWORDS = new Set([
  "fn", "type", "let", "var", "if", "else", "while", "for", "in", "match", "return", "break", "continue",
  "end", "import", "spawn", "and", "or", "not", "extern",
]);
const CONSTANTS = new Set(["true", "false", "none", "some"]);
const TYPES = new Set(["Int", "Float", "Decimal", "Bool", "String", "List", "Map", "Channel", "Json"]);

interface State {
  /** Inside "…{": how many interpolation braces are open, per string level. */
  interp: number[];
  inString: false | '"' | "'";
  afterDecl: boolean;
}

const parser: StreamParser<State> = {
  name: "binx",
  startState: () => ({ interp: [], inString: false, afterDecl: false }),
  token(stream, s) {
    if (s.inString) {
      const q = s.inString;
      while (!stream.eol()) {
        const ch = stream.next();
        if (ch === "\\") {
          stream.next();
          continue;
        }
        if (ch === q) {
          s.inString = false;
          return "string";
        }
        if (q === '"' && ch === "{") {
          s.interp.push(0);
          s.inString = false;
          return "string";
        }
      }
      return "string";
    }
    if (stream.eatSpace()) return null;
    const ch = stream.peek()!;
    if (ch === "#") {
      stream.skipToEnd();
      return "comment";
    }
    if (ch === "}" && s.interp.length && s.interp[s.interp.length - 1] === 0) {
      stream.next();
      s.interp.pop();
      s.inString = '"';
      return "string";
    }
    if (ch === "{" && s.interp.length) s.interp[s.interp.length - 1]++;
    if (ch === "}" && s.interp.length) s.interp[s.interp.length - 1]--;
    if (ch === '"' || ch === "'") {
      stream.next();
      s.inString = ch;
      return "string";
    }
    if (/\d/.test(ch)) {
      // Whole numbers and Floats: 42, 1_000, 3.14, 2e9, 1.5e-7 (not the `..` of a range).
      stream.match(/^\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?/);
      return "number";
    }
    if (/[A-Za-z_]/.test(ch)) {
      const word = stream.match(/^[A-Za-z_][A-Za-z0-9_]*/) as RegExpMatchArray;
      const w = word[0];
      if (s.afterDecl) {
        s.afterDecl = false;
        return /^[A-Z]/.test(w) ? "typeName" : "def";
      }
      if (w === "fn" || w === "type") s.afterDecl = true;
      if (KEYWORDS.has(w)) return "keyword";
      if (CONSTANTS.has(w)) return "atom";
      if (TYPES.has(w) || /^[A-Z]/.test(w)) return "typeName";
      if (stream.peek() === "(") return "variableName.function";
      return "variableName";
    }
    if (stream.match(/^(->|\?\?|\.\.|==|!=|<=|>=|\+\+|--|[+\-*/%]=)/) || stream.match(/^[+\-*/%<>=?!]/)) return "operator";
    stream.next();
    return null;
  },
  languageData: { commentTokens: { line: "#" }, indentOnInput: /^\s*(end|else)$/ },
};

export const binxLanguage = StreamLanguage.define(parser);

/** Colors from the site's code theme (light and dark follow the page). */
export const binxHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: t.keyword, color: "var(--cm-keyword)" },
    { tag: t.comment, color: "var(--cm-comment)", fontStyle: "italic" },
    { tag: t.string, color: "var(--cm-string)" },
    { tag: t.number, color: "var(--cm-number)" },
    { tag: t.atom, color: "var(--cm-number)" },
    { tag: t.typeName, color: "var(--cm-type)" },
    { tag: t.definition(t.variableName), color: "var(--cm-function)" },
    { tag: t.function(t.variableName), color: "var(--cm-function)" },
    { tag: t.operator, color: "var(--cm-keyword)" },
  ]),
);

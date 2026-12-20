import { HighlightStyle, StreamLanguage, syntaxHighlighting, type StreamParser } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

/**
 * BinX for CodeMirror: a small stream tokenizer that matches the TextMate grammar the docs use
 * (editors/binx-grammar), so code looks the same in the editor and on the docs pages.
 */

const KEYWORDS = new Set([
  "fn", "type", "let", "var", "if", "else", "while", "for", "in", "match", "return", "break", "continue",
  "import", "as", "spawn", "and", "or", "not", "extern",
]);
const CONSTANTS = new Set(["true", "false", "none", "some"]);
const TYPES = new Set(["Int", "Float", "Decimal", "Bool", "String", "List", "Map", "Channel", "Json"]);

interface State {
  /** Inside "…{": how many interpolation braces are open, per string level. */
  interp: number[];
  /** The kind of string each open interpolation goes back to. */
  interpQ: ('"' | '"""')[];
  /** `"""` is text over several lines, closed by a line that starts with `"""`. */
  inString: false | '"' | "'" | '"""';
  afterDecl: boolean;
  /** Open `{` blocks (and Maps), for auto-indentation. */
  depth: number;
  /** Inside a `/* … *\/` comment that goes on to the next line. */
  inComment: boolean;
}

const parser: StreamParser<State> = {
  name: "binx",
  startState: () => ({ interp: [], interpQ: [], inString: false, afterDecl: false, depth: 0, inComment: false }),
  copyState: (s) => ({ ...s, interp: [...s.interp], interpQ: [...s.interpQ] }),
  token(stream, s) {
    if (s.inComment) {
      // Comments: `#` and `//` to the end of the line, `/* … */` anywhere (not nested).
      if (stream.skipTo("*/")) {
        stream.match("*/");
        s.inComment = false;
      } else {
        stream.skipToEnd();
      }
      return "comment";
    }
    if (s.inString) {
      const q = s.inString;
      if (q === '"""' && stream.sol() && stream.match(/^\s*"""/)) {
        s.inString = false;
        return "string";
      }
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
        if (q !== "'" && ch === "{") {
          s.interp.push(0);
          s.interpQ.push(q);
          s.inString = false;
          return "string";
        }
      }
      return "string";
    }
    if (stream.eatSpace()) return null;
    const ch = stream.peek()!;
    if ((ch === "#" && !stream.match("#[", false)) || stream.match("//", false)) {
      stream.skipToEnd();
      return "comment";
    }
    // An attribute, `#[Sensitive]`, coloured like a setting (`@inline`).
    if (stream.match(/^#\[[A-Za-z_][A-Za-z0-9_]*\]/)) return "meta";
    if (stream.match("/*")) {
      s.inComment = true;
      if (stream.skipTo("*/")) {
        stream.match("*/");
        s.inComment = false;
      } else {
        stream.skipToEnd();
      }
      return "comment";
    }
    if (ch === "}" && s.interp.length && s.interp[s.interp.length - 1] === 0) {
      stream.next();
      s.interp.pop();
      s.inString = s.interpQ.pop() ?? '"';
      return "string";
    }
    if (ch === "{" && s.interp.length) s.interp[s.interp.length - 1]++;
    if (ch === "}" && s.interp.length) s.interp[s.interp.length - 1]--;
    if (!s.interp.length) {
      if (ch === "{") s.depth++;
      if (ch === "}") s.depth = Math.max(0, s.depth - 1);
    }
    if (stream.match('"""')) {
      s.inString = '"""';
      return "string";
    }
    if (ch === '"' || ch === "'") {
      stream.next();
      s.inString = ch;
      return "string";
    }
    if (/\d/.test(ch)) {
      // Hex and binary (0xFF, 0b1010), whole numbers and Floats: 42, 1_000,
      // 3.14, 2e9, 1.5e-7 (not the `..` of a range).
      stream.match(/^(0[xX][\dA-Fa-f_]+|0[bB][01_]+|\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?)/);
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
    if (ch === "@" && stream.match(/^@[a-z_]+/)) return "meta";
    if (stream.match(/^(<<=|>>=|->|\?\?|\?:|\.\.|==|!=|<=|>=|<<|>>|\+\+|--|[+\-*]%|[+\-*/%&|^]=)/) || stream.match(/^[+\-*/%<>=?!&|^~]/)) return "operator";
    stream.next();
    return null;
  },
  // One level per open `{`; a line starting with `}` goes back one.
  indent: (s, textAfter, cx) => Math.max(0, s.depth - (/^\s*\}/.test(textAfter) ? 1 : 0)) * cx.unit,
  languageData: { commentTokens: { line: "//", block: { open: "/*", close: "*/" } }, indentOnInput: /^\s*\}$/ },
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
    { tag: t.meta, color: "var(--cm-type)" },
  ]),
);

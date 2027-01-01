"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { did } from "@/lib/statistics";

const COMMAND = "curl -fsSL https://binx-lang.org/install.sh | sh";

/** The command that installs BinX, with a button that copies it. */
export function InstallCommand() {
  const [copied, setCopied] = useState(false);
  const code = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(COMMAND);
      setCopied(true);
      did("copy_install");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Not allowed here: select it, ready to copy by hand.
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
    }
  }

  return (
    <div className="home-install">
      <code ref={code} tabIndex={0} aria-label="The command that installs BinX">
        {COMMAND}
      </code>
      <button type="button" onClick={copy} aria-label="Copy the command">
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

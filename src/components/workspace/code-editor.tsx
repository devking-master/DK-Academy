"use client";

import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";

export type Lang = "html" | "css" | "js";

const langExt = { html: () => html(), css: () => css(), js: () => javascript() };

const theme = EditorView.theme({
  "&": { height: "100%", fontSize: "13.5px", backgroundColor: "var(--color-editor)" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65", overflow: "auto" },
  ".cm-gutters": { backgroundColor: "var(--color-editor)", border: "none", color: "#4a5a7a" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "rgb(255 255 255 / 0.04)" },
  "&.cm-focused": { outline: "none" },
});

type Props = {
  value: string;
  lang: Lang;
  readOnly?: boolean;
  label: string;
  /** Bump to replace the document with `value` (used by Reset). */
  resetKey?: number;
  onChange: (v: string) => void;
  onRun?: () => void;
};

/** Reusable CodeMirror 6 editor. Uncontrolled after mount for smooth typing; `resetKey` forces a reload. */
export function CodeEditor({ value, lang, readOnly = false, label, resetKey = 0, onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const cb = useRef({ onChange, onRun });
  const latest = useRef(value);
  useEffect(() => {
    cb.current = { onChange, onRun };
    latest.current = value;
  });

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: latest.current,
        extensions: [
          basicSetup,
          langExt[lang](),
          oneDark,
          theme,
          EditorView.lineWrapping,
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
          EditorView.contentAttributes.of({ "aria-label": label }),
          keymap.of([{ key: "Mod-Enter", run: () => (cb.current.onRun?.(), true) }]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current.onChange(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
  }, [lang, readOnly, label]);

  useEffect(() => {
    const v = view.current;
    if (!v || resetKey === 0) return;
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: latest.current } });
  }, [resetKey]);

  return <div ref={host} className="h-full min-h-0 overflow-hidden" />;
}

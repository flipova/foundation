import React from 'react';

/** A small highlighter for TypeScript/TSX: enough for a code panel, no dependency. */
const KEYWORDS =
  /^(import|export|from|default|function|const|let|var|return|type|interface|extends|as|new|if|else|for|of|in|typeof|void|null|undefined|true|false|async|await|satisfies)$/;

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b[A-Za-z_$][\w$]*\b)|(\b\d[\d_.]*\b)|(<\/?[A-Z][\w.]*)|([\s\S])/g;

export function Code({ code }: { code: string }) {
  const out: React.ReactNode[] = [];
  let m: RegExpExecArray | null;
  let i = 0;
  const token = new RegExp(TOKEN.source, 'g');
  while ((m = token.exec(code))) {
    const [text, comment, str, word, num, tag] = m;
    const cls = comment
      ? 'tk-c'
      : str
        ? 'tk-s'
        : word
          ? KEYWORDS.test(word)
            ? 'tk-k'
            : undefined
          : num
            ? 'tk-n'
            : tag
              ? 'tk-t'
              : undefined;
    out.push(
      cls ? (
        <span key={i++} className={cls}>
          {text}
        </span>
      ) : (
        text
      ),
    );
  }
  return (
    <pre className="code">
      <code>{out}</code>
    </pre>
  );
}

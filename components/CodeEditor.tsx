
import React, { useState } from 'react';

interface CodeEditorProps {
  code: string;
  onCodeChange?: (newCode: string) => void;
  title?: string;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, title = "ARDUINO_SKETCH.INO" }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[#18181b] rounded-lg border border-zinc-800 overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="ml-4 text-xs font-semibold text-zinc-400 code-font uppercase tracking-widest">{title}</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-xs text-zinc-400 hover:text-white transition-colors bg-zinc-800 px-3 py-1 rounded"
        >
          {copied ? 'COPIED!' : 'COPY CODE'}
        </button>
      </div>
      <div className="flex-1 overflow-auto p-6 code-font text-sm leading-relaxed text-blue-300">
        <pre className="whitespace-pre-wrap break-all">
          {code.split('\n').map((line, i) => (
            <div key={i} className="flex group">
              <span className="w-10 text-zinc-600 select-none mr-4 text-right">{i + 1}</span>
              <span className="flex-1 text-zinc-300">{highlightCode(line)}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
};

// Simple pseudo-highlighter for visual flair
const highlightCode = (line: string) => {
  const parts = line.split(/(\s+|[();,{}\[\]])/);
  return parts.map((part, i) => {
    if (/^(#include|void|int|float|byte|digitalRead|digitalWrite|analogRead|delay|Serial|DmxSimple|setup|loop)$/.test(part)) {
      return <span key={i} className="text-blue-400 font-bold">{part}</span>;
    }
    if (/^\/\/.*$/.test(part)) {
      return <span key={i} className="text-zinc-500 italic">{part}</span>;
    }
    if (/^\d+$/.test(part)) {
      return <span key={i} className="text-orange-400">{part}</span>;
    }
    if (/^".*"$/.test(part)) {
      return <span key={i} className="text-green-400">{part}</span>;
    }
    return <span key={i}>{part}</span>;
  });
};

export default CodeEditor;

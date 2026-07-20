import { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
}

const LANG_EXT: Record<string, string> = {
  python: 'py',
  javascript: 'js',
  typescript: 'ts',
  jsx: 'jsx',
  tsx: 'tsx',
  html: 'html',
  css: 'css',
  json: 'json',
  bash: 'sh',
  shell: 'sh',
};

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const download = () => {
    const ext = LANG_EXT[language ?? ''] ?? 'txt';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moestika-snippet.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="my-2.5 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
      <div
        className="flex items-center justify-between px-3.5 py-2 text-[11px] font-mono"
        style={{ background: 'rgba(255,255,255,0.05)', color: '#a1a1aa' }}
      >
        <span>{language || 'code'}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={download}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors"
            style={{ color: 'inherit' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; }}
          >
            <Download size={12} />
          </button>
          <button
            onClick={copy}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors"
            style={{ color: 'inherit' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </div>
      </div>
      <pre
        className="!m-0 text-[13px] p-3.5 overflow-x-auto"
        style={{ background: '#0d0d10', color: '#e4e4e7' }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

import { useMemo } from 'react';
import { CodeBlock } from './code-block';

interface MarkdownContentProps {
  text: string;
}

export function MarkdownContent({ text }: MarkdownContentProps) {
  const parts = useMemo(() => {
    const regex = /```(\w+)?\n([\s\S]*?)```/g;
    const out: { type: 'md' | 'code'; content: string; lang?: string }[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > last) out.push({ type: 'md', content: text.slice(last, m.index) });
      out.push({ type: 'code', lang: m[1], content: m[2] });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ type: 'md', content: text.slice(last) });
    return out;
  }, [text]);

  return (
    <div className="prose-chat text-[14.5px] text-zinc-100">
      {parts.map((p, i) =>
        p.type === 'code' ? (
          <CodeBlock key={i} code={p.content} language={p.lang} />
        ) : (
          <InlineMarkdown key={i} content={p.content} />
        )
      )}
    </div>
  );
}

function InlineMarkdown({ content }: { content: string }) {
  const html = useMemo(() => renderInline(content), [content]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderInline(raw: string): string {
  const lines = escapeHtml(raw).split('\n');
  const out: string[] = [];
  let inList: 'ul' | 'ol' | null = null;

  const closeList = () => {
    if (inList) out.push(inList === 'ul' ? '</ul>' : '</ol>');
    inList = null;
  };

  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    const ulItem = line.match(/^[-*]\s+(.*)$/);
    const olItem = line.match(/^\d+\.\s+(.*)$/);

    if (heading) {
      closeList();
      const level = heading[1].length;
      out.push(`<h${level}>${inlineFormat(heading[2])}</h${level}>`);
    } else if (ulItem) {
      if (inList !== 'ul') { closeList(); out.push('<ul>'); inList = 'ul'; }
      out.push(`<li>${inlineFormat(ulItem[1])}</li>`);
    } else if (olItem) {
      if (inList !== 'ol') { closeList(); out.push('<ol>'); inList = 'ol'; }
      out.push(`<li>${inlineFormat(olItem[1])}</li>`);
    } else if (line.trim() === '') {
      closeList();
    } else {
      closeList();
      out.push(`<p>${inlineFormat(line)}</p>`);
    }
  }
  closeList();
  return out.join('');
}

function inlineFormat(s: string): string {
  return s
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*(?!\*)(.+?)\*(?!\*)/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Hero } from '@/components/home/hero';
import { ChatBubble, ThinkingBubble } from '@/components/chat/chat-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { useChatStore, useActiveSession } from '@/store/chat-store';
import { QUICK_PROMPTS } from '@/config/app';
import { uid } from '@/lib/utils';
import { toast } from 'sonner';

export function ChatArea() {
  const { addMessage, updateMessage, newChat, settings } = useChatStore();
  const active = useActiveSession();
  const [thinking, setThinking] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    });
  }, []);

  useEffect(() => { scrollToBottom(); }, [active?.messages.length, thinking, scrollToBottom]);

  const handleStop = () => {
    abortRef.current?.abort();
    setStreamingId(null);
    setThinking(false);
  };

  const handleSend = useCallback(
    async (text: string, image?: string | null) => {
      if (!text && !image) return;
      let chatId = active?.id;
      if (!chatId) chatId = newChat();

      const userMsg = { id: uid(), role: 'user' as const, content: text, image, createdAt: Date.now() };
      addMessage(chatId, userMsg);
      setThinking(true);

      const aiId = uid();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', content: text }],
            modelId: settings.modelId,
            temperature: settings.temperature,
            topP: settings.topP,
            maxTokens: settings.maxTokens,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          setThinking(false);
          toast.error('Gagal mendapatkan respons dari model.');
          return;
        }

        setThinking(false);
        addMessage(chatId, { id: aiId, role: 'assistant', content: '', streaming: true, createdAt: Date.now() });
        setStreamingId(aiId);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            const dataLine = line.replace(/^data:\s*/, '');
            if (!dataLine || dataLine === '[DONE]') continue;
            try {
              const parsed = JSON.parse(dataLine);
              const delta = parsed.delta ?? parsed.choices?.[0]?.delta?.content ?? '';
              full += delta;
              updateMessage(chatId, aiId, { content: full });
            } catch {
              // ignore malformed chunks
            }
          }
        }

        updateMessage(chatId, aiId, { content: full, streaming: false });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          toast.error('Terjadi kesalahan saat menghubungi model.');
        }
      } finally {
        setStreamingId(null);
        setThinking(false);
      }
    },
    [active?.id, addMessage, newChat, settings, updateMessage]
  );

  const isEmpty = !active || active.messages.length === 0;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <main ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="max-w-[900px] mx-auto w-full px-4 sm:px-6">
          {isEmpty ? (
            <Hero onSuggest={handleSend} prompts={QUICK_PROMPTS} />
          ) : (
            <div className="flex flex-col gap-5 py-6 sm:py-8">
              <AnimatePresence initial={false}>
                {active!.messages.map((m) => (
                  <ChatBubble key={m.id} message={m} />
                ))}
                {thinking && <ThinkingBubble key="thinking" />}
              </AnimatePresence>
              <div className="h-4" />
            </div>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 z-20 w-full">
        <div className="pt-8 pb-4 sm:pb-6 safe-bottom" style={{ background: 'linear-gradient(to top, #09090B 60%, #09090Bf5 80%, transparent)' }}>
          <div className="max-w-[900px] mx-auto px-4 sm:px-6">
            <ChatInput onSend={handleSend} disabled={!!streamingId} onStop={handleStop} />
          </div>
        </div>
      </div>
    </div>
  );
}

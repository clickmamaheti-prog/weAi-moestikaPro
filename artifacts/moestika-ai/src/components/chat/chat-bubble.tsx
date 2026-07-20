import { motion } from 'framer-motion';
import { ChatMessage } from '@/types';
import { Logo } from '@/components/layout/logo';
import { MarkdownContent } from './markdown-content';

export function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`flex w-full gap-2.5 sm:gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="shrink-0 mt-0.5">
          <Logo size={30} glow={false} />
        </div>
      )}
      <div className={`max-w-[86%] sm:max-w-[75%] ${isUser ? 'order-1' : ''}`}>
        <div
          className={
            isUser
              ? 'rounded-2xl rounded-tr-sm px-4 py-2.5 text-[14.5px] text-white shadow-lg'
              : 'glass rounded-2xl rounded-tl-sm px-4 py-3'
          }
          style={isUser ? { background: 'linear-gradient(135deg, #4F46E5, #00D4FF)' } : {}}
        >
          {message.image && (
            <img
              src={message.image}
              alt="lampiran"
              className="rounded-xl mb-2 max-h-52 object-cover"
              style={{ border: '1px solid rgba(255,255,255,0.10)' }}
            />
          )}
          {isUser ? (
            <span className="whitespace-pre-wrap leading-relaxed">{message.content}</span>
          ) : (
            <>
              <MarkdownContent text={message.content} />
              {message.streaming && <span className="caret" />}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ThinkingBubble() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex gap-2.5 sm:gap-3 w-full"
    >
      <div className="shrink-0 mt-0.5">
        <Logo size={30} glow={false} />
      </div>
      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3.5 flex flex-col gap-2 min-w-[140px]">
        <div className="dots"><span></span><span></span><span></span></div>
        <div className="h-2.5 w-40 rounded-full shimmer" />
        <div className="h-2.5 w-24 rounded-full shimmer" />
      </div>
    </motion.div>
  );
}

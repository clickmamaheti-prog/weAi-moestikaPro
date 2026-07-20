import { motion } from 'framer-motion';
import { Code2, Sparkles, Bug, HelpCircle } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { APP_TAGLINE } from '@/config/app';

const ICONS = [Code2, Sparkles, Bug, HelpCircle];

interface HeroProps {
  onSuggest: (prompt: string) => void;
  prompts: { label: string; prompt: string }[];
}

export function Hero({ onSuggest, prompts }: HeroProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-5 pt-14 pb-10 sm:pt-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-6"
      >
        <div className="absolute inset-0 rounded-full animate-pulse-ring" />
        <Logo size={84} floating glow />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="text-4xl sm:text-5xl font-extrabold tracking-tight grad-text mb-3.5"
      >
        Moestika AI
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.28 }}
        className="text-sm sm:text-base max-w-md mb-9 leading-relaxed"
        style={{ color: '#71717a' }}
      >
        {APP_TAGLINE}
      </motion.p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
        {prompts.map((s, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <motion.button
              key={s.label}
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.5, delay: 0.35 + i * 0.07 }}
              whileHover={{ scale: 1.025, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSuggest(s.prompt)}
              className="glass rounded-2xl px-4 py-3.5 text-left text-sm transition-all cursor-pointer"
              style={{ color: '#e4e4e7' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(0,212,255,0.4)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 24px -6px rgba(0,212,255,0.35)';
                (e.currentTarget as HTMLButtonElement).style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = '';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
                (e.currentTarget as HTMLButtonElement).style.color = '#e4e4e7';
              }}
            >
              <div className="flex items-center gap-2.5">
                <Icon size={16} className="text-cyan-300 shrink-0" />
                <span className="truncate">{s.label}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

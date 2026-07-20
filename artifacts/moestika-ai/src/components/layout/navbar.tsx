import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, RefreshCw, Settings, ChevronDown, Sparkles, Check, Moon } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { useChatStore, useActiveSession } from '@/store/chat-store';
import { AIModel } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [models, setModels] = useState<AIModel[]>([]);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  const { settings, updateSettings, toggleSidebar, toggleSettings, clearChat } = useChatStore();
  const active = useActiveSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetch('/api/models')
      .then((r) => r.json())
      .then((d) => setModels(d.models ?? []))
      .catch(() => setModels([]));
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const currentModel = models.find((m) => m.id === settings.modelId) ?? models[0];

  return (
    <header
      className={cn(
        'sticky top-0 z-30 transition-all duration-300 safe-top',
        scrolled ? 'glass-strong shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)]' : 'bg-transparent'
      )}
      style={{ height: 70 }}
    >
      <div className="h-full px-3 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleSidebar(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-full glass transition-colors"
            style={{ color: '#d4d4d8' }}
          >
            <Menu size={16} />
          </button>
          <div className="hidden lg:flex items-center gap-2.5">
            <Logo size={30} glow={false} />
            <span className="font-extrabold grad-text">Moestika AI</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Model selector */}
          <div className="relative" ref={dropRef}>
            <button
              onClick={() => setDropOpen(!dropOpen)}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 h-9 rounded-full glass text-xs sm:text-sm font-medium transition-colors"
              style={{ color: '#e4e4e7' }}
            >
              <Sparkles size={14} className="text-cyan-300" />
              <span className="max-w-[92px] sm:max-w-none truncate">
                {currentModel?.name ?? 'Memuat...'}
              </span>
              <ChevronDown size={14} style={{ color: '#71717a' }} />
            </button>

            <AnimatePresence>
              {dropOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-64 rounded-2xl glass-strong shadow-2xl overflow-hidden z-50 py-1"
                  style={{ border: '1px solid rgba(255,255,255,0.10)' }}
                >
                  {models.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { updateSettings({ modelId: m.id }); setDropOpen(false); }}
                      className="w-full flex flex-col items-start gap-0.5 px-4 py-2.5 text-left transition-colors"
                      style={{ color: '#e4e4e7' }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; }}
                    >
                      <span className="text-sm font-semibold flex items-center gap-2 w-full" style={{ color: '#f4f4f5' }}>
                        {m.name}
                        {m.id === settings.modelId && <Check size={13} className="text-cyan-300 ml-auto" />}
                      </span>
                      {m.description && (
                        <span className="text-[11px]" style={{ color: '#71717a' }}>{m.description}</span>
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => {
              if (active) {
                clearChat(active.id);
                toast.success('Obrolan direset');
              }
            }}
            title="Reset obrolan ini"
            className="w-9 h-9 flex items-center justify-center rounded-full glass transition-colors active:scale-95"
            style={{ color: '#d4d4d8' }}
          >
            <RefreshCw size={16} />
          </button>

          <button
            onClick={() => toast.info('Mode gelap sudah aktif secara default di Moestika AI.')}
            title="Tema"
            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-full glass transition-colors active:scale-95"
            style={{ color: '#d4d4d8' }}
          >
            <Moon size={15} />
          </button>

          <button
            onClick={() => toggleSettings(true)}
            title="Pengaturan"
            className="w-9 h-9 flex items-center justify-center rounded-full glass transition-colors active:scale-95"
            style={{ color: '#d4d4d8' }}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}

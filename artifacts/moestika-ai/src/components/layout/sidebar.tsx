import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Pin, Trash2, Pencil, MessageSquare, X, Settings, Info } from 'lucide-react';
import { useChatStore } from '@/store/chat-store';
import { Logo } from '@/components/layout/logo';
import { truncate } from '@/lib/utils';
import { toast } from 'sonner';

function SidebarContent() {
  const { sessions, activeId, newChat, setActive, deleteChat, renameChat, pinChat, toggleSettings } =
    useChatStore();
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? sessions.filter((s) => s.title.toLowerCase().includes(q)) : sessions;
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  }, [sessions, query]);

  const commitRename = (id: string) => {
    if (editValue.trim()) renameChat(id, editValue.trim());
    setEditingId(null);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-4 py-4">
        <Logo size={30} glow={false} />
        <span className="font-extrabold grad-text">Moestika AI</span>
      </div>

      <div className="px-3">
        <button
          onClick={() => newChat()}
          className="w-full flex items-center justify-center gap-2 h-10 rounded-xl grad-bg text-white text-sm font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: 'none' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 20px -4px rgba(139,92,246,0.6)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
        >
          <Plus size={16} /> Obrolan Baru
        </button>
      </div>

      <div className="px-3 mt-3">
        <div className="flex items-center gap-2 glass rounded-xl px-3 h-9">
          <Search size={14} style={{ color: '#71717a' }} className="shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari obrolan..."
            className="bg-transparent outline-none text-sm w-full"
            style={{ color: '#e4e4e7' }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 mt-3 space-y-0.5">
        {filtered.length === 0 && (
          <p className="text-center text-xs mt-8 px-4" style={{ color: '#52525b' }}>
            {sessions.length === 0 ? 'Belum ada riwayat obrolan.' : 'Tidak ditemukan.'}
          </p>
        )}
        {filtered.map((s) => (
          <div
            key={s.id}
            className="group relative flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors"
            style={{
              background: s.id === activeId ? 'rgba(255,255,255,0.08)' : 'transparent',
            }}
            onClick={() => setActive(s.id)}
            onMouseEnter={(e) => {
              if (s.id !== activeId) (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.05)';
            }}
            onMouseLeave={(e) => {
              if (s.id !== activeId) (e.currentTarget as HTMLDivElement).style.background = 'transparent';
            }}
          >
            <MessageSquare size={14} style={{ color: '#71717a' }} className="shrink-0" />
            {editingId === s.id ? (
              <input
                autoFocus
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onBlur={() => commitRename(s.id)}
                onKeyDown={(e) => e.key === 'Enter' && commitRename(s.id)}
                className="flex-1 bg-transparent outline-none text-sm text-white"
                style={{ borderBottom: '1px solid rgba(0,212,255,0.5)' }}
              />
            ) : (
              <span className="flex-1 truncate text-sm" style={{ color: s.id === activeId ? '#fff' : '#d4d4d8' }}>
                {truncate(s.title, 26)}
              </span>
            )}
            {s.pinned && <Pin size={11} className="text-cyan-300 shrink-0" />}

            <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
              <button
                onClick={(e) => { e.stopPropagation(); pinChat(s.id); }}
                title="Pin"
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: '#71717a' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)'; (e.currentTarget as HTMLButtonElement).style.color = '#67e8f9'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = '#71717a'; }}
              >
                <Pin size={12} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setEditingId(s.id); setEditValue(s.title); }}
                title="Ganti nama"
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: '#71717a' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = '#71717a'; }}
              >
                <Pencil size={12} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteChat(s.id);
                  toast.success('Obrolan dihapus');
                }}
                title="Hapus"
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: '#71717a' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.15)'; (e.currentTarget as HTMLButtonElement).style.color = '#f87171'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = '#71717a'; }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="px-2 py-3 space-y-0.5" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          onClick={() => toggleSettings(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors"
          style={{ color: '#d4d4d8' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = '#d4d4d8'; }}
        >
          <Settings size={15} /> Pengaturan
        </button>
        <button
          onClick={() => toast.info('Moestika AI — asisten AI modern untuk coding, menulis, dan analisis.')}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors"
          style={{ color: '#d4d4d8' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = '#d4d4d8'; }}
        >
          <Info size={15} /> Tentang
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useChatStore();

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex w-[268px] shrink-0 glass-strong flex-col" style={{ borderRight: '1px solid rgba(255,255,255,0.08)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => toggleSidebar(false)}
              className="fixed inset-0 z-40 lg:hidden"
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-[82vw] max-w-[300px] glass-strong flex flex-col lg:hidden safe-top"
            >
              <button
                onClick={() => toggleSidebar(false)}
                className="absolute right-3 top-3 p-1.5 rounded-full transition-colors"
                style={{ color: '#71717a' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; }}
              >
                <X size={16} />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

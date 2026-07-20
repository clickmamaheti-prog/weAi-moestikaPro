import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { Background } from '@/components/layout/background';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { ChatArea } from '@/components/chat/chat-area';
import { SettingsModal } from '@/components/settings/settings-modal';
import { useChatStore } from '@/store/chat-store';

export default function App() {
  const sessions = useChatStore((s) => s.sessions);
  const activeId = useChatStore((s) => s.activeId);
  const setActive = useChatStore((s) => s.setActive);

  useEffect(() => {
    if (!activeId && sessions.length > 0) {
      const mostRecent = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt)[0];
      setActive(mostRecent.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ height: '100dvh', display: 'flex', overflow: 'hidden', position: 'relative', background: '#09090B' }}>
      <Background />
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar />
        <ChatArea />
      </div>
      <SettingsModal />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(18,18,22,0.95)',
            border: '1px solid rgba(255,255,255,0.10)',
            color: '#f4f4f5',
            backdropFilter: 'blur(20px)',
          },
        }}
      />
    </div>
  );
}

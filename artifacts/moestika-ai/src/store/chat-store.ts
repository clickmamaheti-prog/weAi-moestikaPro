import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChatSession, ChatMessage, ChatSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/config/app';
import { uid, truncate } from '@/lib/utils';

interface ChatState {
  sessions: ChatSession[];
  activeId: string | null;
  sidebarOpen: boolean;
  settingsOpen: boolean;
  settings: ChatSettings;

  newChat: () => string;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  pinChat: (id: string) => void;
  setActive: (id: string | null) => void;
  addMessage: (chatId: string, message: ChatMessage) => void;
  updateMessage: (chatId: string, messageId: string, patch: Partial<ChatMessage>) => void;
  clearChat: (id: string) => void;
  toggleSidebar: (open?: boolean) => void;
  toggleSettings: (open?: boolean) => void;
  updateSettings: (patch: Partial<ChatSettings>) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeId: null,
      sidebarOpen: false,
      settingsOpen: false,
      settings: DEFAULT_SETTINGS,

      newChat: () => {
        const id = uid();
        const session: ChatSession = {
          id,
          title: 'Obrolan Baru',
          messages: [],
          pinned: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((s) => ({ sessions: [session, ...s.sessions], activeId: id }));
        return id;
      },

      deleteChat: (id) =>
        set((s) => {
          const sessions = s.sessions.filter((c) => c.id !== id);
          const activeId = s.activeId === id ? sessions[0]?.id ?? null : s.activeId;
          return { sessions, activeId };
        }),

      renameChat: (id, title) =>
        set((s) => ({
          sessions: s.sessions.map((c) => (c.id === id ? { ...c, title } : c)),
        })),

      pinChat: (id) =>
        set((s) => ({
          sessions: s.sessions.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)),
        })),

      setActive: (id) => set({ activeId: id, sidebarOpen: false }),

      addMessage: (chatId, message) =>
        set((s) => ({
          sessions: s.sessions.map((c) => {
            if (c.id !== chatId) return c;
            const isFirstUserMsg = c.messages.length === 0 && message.role === 'user';
            return {
              ...c,
              messages: [...c.messages, message],
              title: isFirstUserMsg ? truncate(message.content || 'Obrolan Baru', 42) : c.title,
              updatedAt: Date.now(),
            };
          }),
        })),

      updateMessage: (chatId, messageId, patch) =>
        set((s) => ({
          sessions: s.sessions.map((c) =>
            c.id !== chatId
              ? c
              : {
                  ...c,
                  messages: c.messages.map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
                }
          ),
        })),

      clearChat: (id) =>
        set((s) => ({
          sessions: s.sessions.map((c) => (c.id === id ? { ...c, messages: [] } : c)),
        })),

      toggleSidebar: (open) => set((s) => ({ sidebarOpen: open ?? !s.sidebarOpen })),
      toggleSettings: (open) => set((s) => ({ settingsOpen: open ?? !s.settingsOpen })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
    }),
    { name: 'moestika-ai-store' }
  )
);

export function useActiveSession() {
  const { sessions, activeId } = useChatStore();
  return sessions.find((s) => s.id === activeId) ?? null;
}

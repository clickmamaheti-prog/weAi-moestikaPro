import { useEffect, useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/moestika-dialog';
import { Switch, Slider } from '@/components/ui/controls';
import { useChatStore, useActiveSession } from '@/store/chat-store';
import { AIModel } from '@/types';
import { toast } from 'sonner';

export function SettingsModal() {
  const { settingsOpen, toggleSettings, settings, updateSettings, clearChat } = useChatStore();
  const active = useActiveSession();
  const [models, setModels] = useState<AIModel[]>([]);

  useEffect(() => {
    if (!settingsOpen) return;
    fetch('/api/models')
      .then((r) => r.json())
      .then((d) => setModels(d.models ?? []))
      .catch(() => setModels([]));
  }, [settingsOpen]);

  const exportMarkdown = () => {
    if (!active || active.messages.length === 0) {
      toast.error('Tidak ada obrolan untuk diekspor');
      return;
    }
    const md = active.messages
      .map((m) => `**${m.role === 'user' ? 'Kamu' : 'Moestika AI'}:**\n\n${m.content}\n`)
      .join('\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.title || 'obrolan'}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Obrolan diekspor sebagai Markdown');
  };

  return (
    <Dialog open={settingsOpen} onOpenChange={toggleSettings}>
      <DialogContent>
        <DialogTitle>Pengaturan</DialogTitle>

        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          <div>
            <label className="text-sm font-medium mb-2 block" style={{ color: '#d4d4d8' }}>Model</label>
            <select
              value={settings.modelId}
              onChange={(e) => updateSettings({ modelId: e.target.value })}
              className="w-full glass rounded-xl px-3 h-10 text-sm outline-none"
              style={{ color: '#f4f4f5', background: 'rgba(255,255,255,0.04)' }}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id} style={{ background: '#18181b' }}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: '#d4d4d8' }}>Temperature</label>
              <span className="text-xs font-mono text-cyan-300">{settings.temperature.toFixed(2)}</span>
            </div>
            <Slider
              value={[settings.temperature]}
              min={0} max={2} step={0.05}
              onValueChange={([v]) => updateSettings({ temperature: v })}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: '#d4d4d8' }}>Top P</label>
              <span className="text-xs font-mono text-cyan-300">{settings.topP.toFixed(2)}</span>
            </div>
            <Slider
              value={[settings.topP]}
              min={0} max={1} step={0.05}
              onValueChange={([v]) => updateSettings({ topP: v })}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: '#d4d4d8' }}>Max Tokens</label>
              <span className="text-xs font-mono text-cyan-300">{settings.maxTokens}</span>
            </div>
            <Slider
              value={[settings.maxTokens]}
              min={256} max={8192} step={256}
              onValueChange={([v]) => updateSettings({ maxTokens: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" style={{ color: '#d4d4d8' }}>Streaming Response</label>
            <Switch
              checked={settings.streaming}
              onCheckedChange={(v) => updateSettings({ streaming: v })}
            />
          </div>

          <div className="pt-3 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              onClick={exportMarkdown}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors"
              style={{ color: '#d4d4d8' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = '#d4d4d8'; }}
            >
              <FileText size={15} /> Ekspor Obrolan (Markdown)
            </button>
            <button
              onClick={() => {
                if (active) {
                  clearChat(active.id);
                  toast.success('Obrolan dikosongkan');
                }
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors"
              style={{ color: '#f87171' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.10)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = ''; }}
            >
              <Trash2 size={15} /> Hapus Isi Obrolan Ini
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

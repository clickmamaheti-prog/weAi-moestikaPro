import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImageIcon, Send, Square, Mic, X } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string, image?: string | null) => void;
  disabled: boolean;
  onStop: () => void;
}

export function ChatInput({ onSend, disabled, onStop }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const autoResize = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 168) + 'px';
  };

  useEffect(() => { autoResize(); }, [value]);

  const submit = () => {
    const text = value.trim();
    if (!text && !imgPreview) return;
    onSend(text, imgPreview);
    setValue('');
    setImgPreview(null);
    requestAnimationFrame(autoResize);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const readImage = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setImgPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readImage(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readImage(file);
  };

  return (
    <div
      className="w-full"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <AnimatePresence>
        {imgPreview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2 flex items-center gap-2"
          >
            <div className="relative">
              <img src={imgPreview} className="h-16 w-16 object-cover rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.10)' }} />
              <button
                onClick={() => setImgPreview(null)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: '#27272a', border: '1px solid rgba(255,255,255,0.10)' }}
              >
                <X size={11} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`neon-ring glass rounded-[28px] px-2.5 sm:px-3 py-2 flex items-end gap-1.5 sm:gap-2 transition-shadow duration-300 ${dragging ? 'ring-2 ring-cyan-400/70' : ''}`}
      >
        <button
          onClick={() => fileRef.current?.click()}
          title="Unggah gambar"
          className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors active:scale-95"
          style={{ color: '#71717a' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#67e8f9'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#71717a'; e.currentTarget.style.background = ''; }}
        >
          <ImageIcon size={19} />
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

        <textarea
          ref={taRef}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Tanyakan apa saja atau buat prompt gambar..."
          className="flex-1 bg-transparent outline-none resize-none py-2.5 max-h-[168px] leading-relaxed"
          style={{ fontSize: '14.5px', color: '#e4e4e7' }}
        />

        <button
          title="Input suara"
          className="hidden sm:flex shrink-0 w-10 h-10 rounded-full items-center justify-center transition-colors active:scale-95"
          style={{ color: '#71717a' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#c4b5fd'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#71717a'; e.currentTarget.style.background = ''; }}
        >
          <Mic size={18} />
        </button>

        <button
          onClick={disabled ? onStop : submit}
          disabled={!disabled && !value.trim() && !imgPreview}
          className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed"
          style={disabled
            ? { background: '#3f3f46' }
            : { backgroundImage: 'linear-gradient(135deg, #00D4FF, #4F46E5, #8B5CF6, #EC4899)' }
          }
        >
          {disabled ? <Square size={15} className="text-white" /> : <Send size={16} className="text-white" />}
        </button>
      </div>
      <p className="text-center text-[11px] mt-2 hidden sm:block" style={{ color: '#52525b' }}>
        Moestika AI dapat membuat kesalahan. Periksa kembali informasi penting.
      </p>
    </div>
  );
}

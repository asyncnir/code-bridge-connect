import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip, Code2, X } from 'lucide-react';
import { useCodeDetection } from '@/hooks/useCodeDetection';
import { toast } from 'sonner';

interface MessageInputProps {
  onSendMessage: (content: string, type: 'text' | 'code', codeLanguage?: string) => void;
  onSendFile: (file: File) => void;
  disabled?: boolean;
}

export function MessageInput({ onSendMessage, onSendFile, disabled }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [isCodeMode, setIsCodeMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { detectLanguage } = useCodeDetection();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || disabled) return;

    const { isCode, language } = detectLanguage(message);
    const type = isCodeMode || isCode ? 'code' : 'text';
    onSendMessage(message, type, language || undefined);
    setMessage('');
    setIsCodeMode(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be under 50MB');
        return;
      }
      onSendFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be under 50MB');
        return;
      }
      onSendFile(file);
    }
  }, [onSendFile]);

  return (
    <div
      className={`border-t border-border/50 bg-card/80 backdrop-blur-sm p-4 transition-colors ${isDragging ? 'bg-primary/5 border-primary/50' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/10 backdrop-blur-sm z-10 pointer-events-none">
          <p className="text-lg font-medium text-primary">Drop file to send</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="shrink-0"
        >
          <Paperclip className="w-5 h-5" />
        </Button>

        <Button
          type="button"
          variant={isCodeMode ? 'default' : 'ghost'}
          size="icon"
          onClick={() => setIsCodeMode(!isCodeMode)}
          disabled={disabled}
          className={`shrink-0 ${isCodeMode ? 'gradient-bg' : ''}`}
        >
          {isCodeMode ? <X className="w-5 h-5" /> : <Code2 className="w-5 h-5" />}
        </Button>

        <div className="flex-1 relative">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isCodeMode ? 'Paste your code here...' : 'Type a message...'}
            disabled={disabled}
            className={`min-h-[44px] max-h-32 resize-none pr-12 ${isCodeMode ? 'font-mono text-sm' : ''}`}
            rows={1}
          />
        </div>

        <Button
          type="submit"
          size="icon"
          disabled={!message.trim() || disabled}
          className="shrink-0 gradient-bg"
        >
          <Send className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
}

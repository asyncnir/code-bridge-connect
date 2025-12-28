import { useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, Download, FileIcon, ImageIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-markup';

interface Message {
  id: string;
  sender_id: string;
  content: string | null;
  message_type: 'text' | 'code' | 'file';
  code_language: string | null;
  file_name: string | null;
  file_url: string | null;
  file_size: number | null;
  file_type: string | null;
  created_at: string;
}

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const highlightedCode = useMemo(() => {
    if (message.message_type !== 'code' || !message.content) return null;

    const lang = message.code_language || 'javascript';
    const grammar = Prism.languages[lang] || Prism.languages.javascript;
    
    try {
      return Prism.highlight(message.content, grammar, lang);
    } catch {
      return message.content;
    }
  }, [message.content, message.code_language, message.message_type]);

  useEffect(() => {
    if (message.message_type === 'code') {
      Prism.highlightAll();
    }
  }, [message.message_type]);

  const handleCopy = async () => {
    if (!message.content) return;
    
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const isImage = message.file_type?.startsWith('image/');

  return (
    <div
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in`}
    >
      <div
        className={`max-w-[85%] md:max-w-[70%] ${
          isOwn
            ? 'animate-slide-in-right'
            : 'animate-slide-in-left'
        }`}
      >
        {/* Message Content */}
        <div
          className={`rounded-2xl overflow-hidden ${
            message.message_type === 'code'
              ? 'bg-code'
              : isOwn
              ? 'bg-message-sent text-primary-foreground'
              : 'bg-message-received text-foreground'
          } ${message.message_type === 'file' ? 'p-0' : 'px-4 py-3'}`}
        >
          {/* Text Message */}
          {message.message_type === 'text' && (
            <p className="text-sm md:text-base whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )}

          {/* Code Message */}
          {message.message_type === 'code' && message.content && (
            <div className="relative">
              {/* Language Badge & Copy Button */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-border/20">
                <span className="text-xs font-mono text-muted-foreground uppercase">
                  {message.code_language || 'code'}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-7 px-2 text-muted-foreground hover:text-foreground"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-success" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span className="ml-1 text-xs">{copied ? 'Copied!' : 'Copy'}</span>
                </Button>
              </div>
              
              {/* Code Content */}
              <pre className="!m-0 !rounded-none overflow-x-auto">
                <code
                  className={`language-${message.code_language || 'javascript'}`}
                  dangerouslySetInnerHTML={{ __html: highlightedCode || message.content }}
                />
              </pre>
            </div>
          )}

          {/* File Message */}
          {message.message_type === 'file' && message.file_url && (
            <div className={`${isOwn ? 'bg-message-sent' : 'bg-message-received'}`}>
              {/* Image Preview */}
              {isImage && (
                <a href={message.file_url} target="_blank" rel="noopener noreferrer">
                  <img
                    src={message.file_url}
                    alt={message.file_name || 'Image'}
                    className="max-w-full max-h-64 object-contain"
                  />
                </a>
              )}

              {/* File Info */}
              <div className="flex items-center gap-3 p-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isOwn ? 'bg-primary-foreground/20' : 'bg-muted'
                }`}>
                  {isImage ? (
                    <ImageIcon className={`w-5 h-5 ${isOwn ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                  ) : (
                    <FileIcon className={`w-5 h-5 ${isOwn ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${isOwn ? 'text-primary-foreground' : 'text-foreground'}`}>
                    {message.file_name}
                  </p>
                  <p className={`text-xs ${isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                    {message.file_size ? formatFileSize(message.file_size) : 'File'}
                  </p>
                </div>
                <a
                  href={message.file_url}
                  download={message.file_name}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant={isOwn ? 'secondary' : 'outline'}
                    size="sm"
                    className="shrink-0"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <p className={`text-xs text-muted-foreground mt-1 ${isOwn ? 'text-right' : 'text-left'}`}>
          {formatTime(message.created_at)}
        </p>
      </div>
    </div>
  );
}

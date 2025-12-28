import { QRCodeSVG } from 'qrcode.react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
}

export function QRCodeModal({ isOpen, onClose, roomCode }: QRCodeModalProps) {
  const [copied, setCopied] = useState(false);
  const roomUrl = `${window.location.origin}?room=${roomCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Join Room</DialogTitle>
          <DialogDescription className="text-center">
            Scan this QR code with your phone to join <strong>{roomCode}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-6">
          {/* QR Code */}
          <div className="p-4 bg-white rounded-2xl shadow-lg">
            <QRCodeSVG
              value={roomUrl}
              size={200}
              level="H"
              includeMargin={false}
              className="rounded-lg"
            />
          </div>

          {/* URL Display */}
          <div className="w-full">
            <p className="text-xs text-muted-foreground text-center mb-2">Or copy the link:</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 text-sm bg-muted rounded-lg truncate">
                {roomUrl}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopy}
                className="shrink-0"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Code2, LogOut, Users, QrCode } from 'lucide-react';

interface RoomHeaderProps {
  roomCode: string;
  participantCount: number;
  isConnected: boolean;
  onLeave: () => void;
  onShowQR: () => void;
}

export function RoomHeader({ roomCode, participantCount, isConnected, onLeave, onShowQR }: RoomHeaderProps) {
  return (
    <header className="h-16 border-b border-border/50 bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 md:px-6">
      {/* Logo & Room Info */}
      <div className="flex items-center gap-3 md:gap-4">
        <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center shadow-sm">
          <Code2 className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm md:text-base">Room:</span>
            <code className="px-2 py-0.5 rounded bg-muted text-sm font-mono">{roomCode}</code>
          </div>
        </div>
      </div>

      {/* Status & Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Connection Status */}
        <Badge 
          variant={isConnected ? "default" : "secondary"}
          className={`${isConnected ? 'bg-success hover:bg-success/90' : 'animate-pulse-soft'} hidden sm:flex`}
        >
          <Users className="w-3 h-3 mr-1" />
          {participantCount} {isConnected ? 'connected' : 'waiting...'}
        </Badge>

        {/* Mobile Connection Indicator */}
        <div className={`sm:hidden w-2 h-2 rounded-full ${isConnected ? 'bg-success' : 'bg-muted-foreground animate-pulse'}`} />

        {/* QR Code Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onShowQR}
          className="h-9"
        >
          <QrCode className="w-4 h-4 md:mr-2" />
          <span className="hidden md:inline">QR Code</span>
        </Button>

        {/* Leave Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onLeave}
          className="h-9 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-4 h-4 md:mr-2" />
          <span className="hidden md:inline">Leave</span>
        </Button>
      </div>
    </header>
  );
}

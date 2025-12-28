import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LandingPage } from '@/components/LandingPage';
import { RoomHeader } from '@/components/RoomHeader';
import { MessageBubble } from '@/components/MessageBubble';
import { MessageInput } from '@/components/MessageInput';
import { QRCodeModal } from '@/components/QRCodeModal';
import { useRoom } from '@/hooks/useRoom';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const Index = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showQR, setShowQR] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const {
    room,
    messages,
    participants,
    participantId,
    isLoading,
    error,
    joinRoom,
    leaveRoom,
    sendMessage,
    uploadFile,
    isConnected,
  } = useRoom(null);

  // Auto-join from URL param
  useEffect(() => {
    const roomParam = searchParams.get('room');
    if (roomParam && !room) {
      handleJoinRoom(roomParam);
    }
  }, [searchParams]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Show error toast
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const handleJoinRoom = async (roomCode: string) => {
    const result = await joinRoom(roomCode);
    if (result) {
      setSearchParams({ room: roomCode.toLowerCase() });
      toast.success(`Joined room: ${roomCode}`);
    }
  };

  const handleLeaveRoom = () => {
    leaveRoom();
    setSearchParams({});
    toast.info('Left room');
  };

  const handleSendMessage = async (content: string, type: 'text' | 'code', codeLanguage?: string) => {
    await sendMessage(content, type, { codeLanguage });
  };

  const handleSendFile = async (file: File) => {
    const uploadedFile = await uploadFile(file);
    if (uploadedFile) {
      await sendMessage(file.name, 'file', {
        fileName: uploadedFile.name,
        fileUrl: uploadedFile.url,
        fileSize: uploadedFile.size,
        fileType: uploadedFile.type,
      });
      toast.success('File sent!');
    } else {
      toast.error('Failed to upload file');
    }
  };

  // Show landing page if not in a room
  if (!room) {
    return <LandingPage onJoinRoom={handleJoinRoom} isLoading={isLoading} />;
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <RoomHeader
        roomCode={room.room_code}
        participantCount={participants.length}
        isConnected={isConnected}
        onLeave={handleLeaveRoom}
        onShowQR={() => setShowQR(true)}
      />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              {isConnected ? (
                <p>Start sending messages, code, or files!</p>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p>Waiting for someone to join...</p>
                  <p className="text-sm">Share the QR code or room name</p>
                </div>
              )}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.sender_id === participantId}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput
        onSendMessage={handleSendMessage}
        onSendFile={handleSendFile}
        disabled={isLoading}
      />

      <QRCodeModal
        isOpen={showQR}
        onClose={() => setShowQR(false)}
        roomCode={room.room_code}
      />
    </div>
  );
};

export default Index;

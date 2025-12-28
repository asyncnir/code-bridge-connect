import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { nanoid } from 'nanoid';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface Message {
  id: string;
  room_id: string;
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

interface Participant {
  id: string;
  room_id: string;
  participant_id: string;
  joined_at: string;
}

interface Room {
  id: string;
  room_code: string;
  created_at: string;
}

export function useRoom(roomCode: string | null) {
  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [participantId] = useState(() => nanoid(10));
  const channelRef = useRef<RealtimeChannel | null>(null);

  const joinRoom = useCallback(async (code: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if room exists
      let { data: existingRoom, error: fetchError } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_code', code.toLowerCase())
        .maybeSingle();

      if (fetchError) throw fetchError;

      // Create room if it doesn't exist
      if (!existingRoom) {
        const { data: newRoom, error: createError } = await supabase
          .from('rooms')
          .insert({ room_code: code.toLowerCase() })
          .select()
          .single();

        if (createError) throw createError;
        existingRoom = newRoom;
      }

      setRoom(existingRoom);

      // Join as participant
      await supabase
        .from('room_participants')
        .upsert({
          room_id: existingRoom.id,
          participant_id: participantId,
        });

      // Load existing messages
      const { data: existingMessages, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('room_id', existingRoom.id)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;
      setMessages(existingMessages as Message[] || []);

      // Load participants
      const { data: existingParticipants, error: participantsError } = await supabase
        .from('room_participants')
        .select('*')
        .eq('room_id', existingRoom.id);

      if (participantsError) throw participantsError;
      setParticipants(existingParticipants as Participant[] || []);

      return existingRoom;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join room');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [participantId]);

  const leaveRoom = useCallback(async () => {
    if (!room) return;

    try {
      await supabase
        .from('room_participants')
        .delete()
        .eq('room_id', room.id)
        .eq('participant_id', participantId);

      // Check if room is empty and clean up
      const { data: remainingParticipants } = await supabase
        .from('room_participants')
        .select('id')
        .eq('room_id', room.id);

      if (!remainingParticipants?.length) {
        // Delete all messages and the room
        await supabase.from('messages').delete().eq('room_id', room.id);
        await supabase.from('rooms').delete().eq('id', room.id);
      }
    } catch (err) {
      console.error('Error leaving room:', err);
    }

    setRoom(null);
    setMessages([]);
    setParticipants([]);
  }, [room, participantId]);

  const sendMessage = useCallback(async (
    content: string,
    type: 'text' | 'code' | 'file' = 'text',
    options?: {
      codeLanguage?: string;
      fileName?: string;
      fileUrl?: string;
      fileSize?: number;
      fileType?: string;
    }
  ) => {
    if (!room) return null;

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          room_id: room.id,
          sender_id: participantId,
          content,
          message_type: type,
          code_language: options?.codeLanguage || null,
          file_name: options?.fileName || null,
          file_url: options?.fileUrl || null,
          file_size: options?.fileSize || null,
          file_type: options?.fileType || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error sending message:', err);
      return null;
    }
  }, [room, participantId]);

  const uploadFile = useCallback(async (file: File) => {
    if (!room) return null;

    const fileExt = file.name.split('.').pop();
    const fileName = `${room.id}/${nanoid()}.${fileExt}`;

    try {
      const { data, error } = await supabase.storage
        .from('room-files')
        .upload(fileName, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('room-files')
        .getPublicUrl(data.path);

      return {
        url: publicUrl,
        name: file.name,
        size: file.size,
        type: file.type,
      };
    } catch (err) {
      console.error('Error uploading file:', err);
      return null;
    }
  }, [room]);

  // Set up realtime subscriptions
  useEffect(() => {
    if (!room) return;

    const channel = supabase
      .channel(`room-${room.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages((prev) => {
            if (prev.some(m => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'room_participants',
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const newParticipant = payload.new as Participant;
          setParticipants((prev) => {
            if (prev.some(p => p.id === newParticipant.id)) return prev;
            return [...prev, newParticipant];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'room_participants',
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const deletedParticipant = payload.old as Participant;
          setParticipants((prev) => 
            prev.filter(p => p.id !== deletedParticipant.id)
          );
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
    };
  }, [room]);

  // Leave room on unmount
  useEffect(() => {
    return () => {
      if (room) {
        leaveRoom();
      }
    };
  }, []);

  return {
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
    isConnected: participants.length > 1,
  };
}

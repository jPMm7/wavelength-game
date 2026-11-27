import { useEffect, useState, useRef, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface RoomSyncChannel {
  on: (
    type: 'broadcast',
    filter: { event: string },
    callback: (payload: { event: string; payload: any }) => void
  ) => RoomSyncChannel;
}

interface BroadcastListener {
  event: string;
  callback: (payload: { event: string; payload: any }) => void;
}

export function useRoomSync(roomId: string) {
  const [channel, setChannel] = useState<RoomSyncChannel | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const supabaseChannelRef = useRef<RealtimeChannel | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const isSupabaseConnectedRef = useRef(false);
  const pendingMessagesRef = useRef<Array<{ event: string; payload: any }>>([]);

  useEffect(() => {
    if (!roomId) return;

    const listeners = new Set<BroadcastListener>();
    let isLocalConnected = false;

    const dispatchMessage = (msg: { event: string; payload: any }) => {
      listeners.forEach((listener) => {
        if (listener.event === '*' || listener.event === msg.event) {
          listener.callback(msg);
        }
      });
    };

    // Local same-browser tab sync fallback (works offline / when Supabase is unavailable)
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`room-${roomId}`);
      bc.onmessage = (e) => {
        if (e.data && e.data.event) {
          dispatchMessage(e.data);
        }
      };
      broadcastChannelRef.current = bc;
      isLocalConnected = true;
    }

    // Supabase Realtime channel for cross-device sync
    const roomChannel = supabase.channel(`room-${roomId}`, {
      config: {
        broadcast: {
          ack: false,
        },
      },
    });

    roomChannel
      .on('broadcast', { event: '*' }, (msg) => {
        dispatchMessage({ event: msg.event, payload: msg.payload });
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          isSupabaseConnectedRef.current = true;
          setIsConnected(true);

          // Flush any messages sent before Supabase finished subscribing
          const queued = pendingMessagesRef.current.splice(0);
          queued.forEach((msg) => {
            roomChannel.send({
              type: 'broadcast',
              event: msg.event,
              payload: msg.payload,
            });
          });
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          isSupabaseConnectedRef.current = false;
          setIsConnected(isLocalConnected);
        } else {
          isSupabaseConnectedRef.current = false;
        }
      });

    supabaseChannelRef.current = roomChannel;

    const syncChannel: RoomSyncChannel = {
      on(_type, filter, callback) {
        listeners.add({ event: filter?.event || '*', callback });
        return syncChannel;
      },
    };

    setChannel(syncChannel);

    return () => {
      listeners.clear();
      pendingMessagesRef.current = [];
      if (bc) {
        bc.close();
      }
      broadcastChannelRef.current = null;
      isSupabaseConnectedRef.current = false;
      supabaseChannelRef.current = null;
      roomChannel.unsubscribe();
      setChannel(null);
      setIsConnected(false);
    };
  }, [roomId]);

  const broadcastMessage = useCallback(async (event: string, payload: any) => {
    if (isSupabaseConnectedRef.current && supabaseChannelRef.current) {
      await supabaseChannelRef.current.send({
        type: 'broadcast',
        event: event,
        payload: payload,
      });
      return;
    }

    // Queue for Supabase so it delivers cross-device as soon as SUBSCRIBED
    pendingMessagesRef.current.push({ event, payload });

    if (broadcastChannelRef.current) {
      broadcastChannelRef.current.postMessage({
        event,
        payload,
      });
    }
  }, []);

  return { channel, isConnected, broadcastMessage };
}

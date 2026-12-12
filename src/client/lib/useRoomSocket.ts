import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ClientMessage,
  ClientRole,
  DrawStroke,
  RoomPrivateState,
  RoomPublicState,
  ServerMessage,
} from "../../shared/protocol";

export interface DrawEventHandlers {
  onStroke?: (stroke: DrawStroke) => void;
  onClear?: () => void;
  onUndo?: (strokeId: string) => void;
}

export function useRoomSocket(
  roomCode: string | null,
  role: ClientRole,
  drawHandlers?: DrawEventHandlers
) {
  const [connected, setConnected] = useState(false);
  const [publicState, setPublicState] = useState<RoomPublicState | null>(null);
  const [privateState, setPrivateState] = useState<RoomPrivateState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [clockOffset, setClockOffset] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const drawHandlersRef = useRef(drawHandlers);
  drawHandlersRef.current = drawHandlers;

  const reconnectTimerRef = useRef<number | null>(null);

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    if (!roomCode) return;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${proto}//${window.location.host}/api/rooms/${encodeURIComponent(
        roomCode.toUpperCase()
      )}/ws?role=${role}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) {
          ws.close();
          return;
        }
        setConnected(true);
        setErrorMsg(null);
        if (role === "tv") {
          ws.send(JSON.stringify({ type: "tv_hello" } satisfies ClientMessage));
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as ServerMessage;
          if (msg.type === "welcome") {
            if (msg.playerId) setPlayerId(msg.playerId);
          } else if (msg.type === "state") {
            setPublicState(msg.publicState);
            if (msg.privateState) {
              setPrivateState(msg.privateState);
              setPlayerId(msg.privateState.playerId);
            }
            if (msg.publicState.serverTime) {
              setClockOffset(msg.publicState.serverTime - Date.now());
            }
          } else if (msg.type === "draw_stroke") {
            drawHandlersRef.current?.onStroke?.(msg.stroke);
          } else if (msg.type === "draw_clear") {
            drawHandlersRef.current?.onClear?.();
          } else if (msg.type === "draw_undo") {
            drawHandlersRef.current?.onUndo?.(msg.strokeId);
          } else if (msg.type === "error") {
            setErrorMsg(msg.message);
          }
        } catch {
          // Ignore malformed server payload
        }
      };

      ws.onclose = () => {
        setConnected(false);
        setPlayerId(null);
        if (!disposed) {
          reconnectTimerRef.current = window.setTimeout(connect, 1800);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [roomCode, role]);

  const clearError = useCallback(() => setErrorMsg(null), []);

  return {
    connected,
    publicState,
    privateState,
    playerId,
    errorMsg,
    clearError,
    clockOffset,
    send,
  };
}

export function useCountdown(targetTimestamp: number | null | undefined, clockOffset = 0): number {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!targetTimestamp || targetTimestamp <= 0) {
      setSecondsLeft(0);
      return;
    }

    const update = () => {
      const nowServer = Date.now() + clockOffset;
      const diff = Math.max(0, Math.ceil((targetTimestamp - nowServer) / 1000));
      setSecondsLeft(diff);
    };

    update();
    const id = window.setInterval(update, 250);
    return () => clearInterval(id);
  }, [targetTimestamp, clockOffset]);

  return secondsLeft;
}

import { Client, type StompSubscription } from "@stomp/stompjs";
import type { NoteUpdateMessageType } from "../../types/note";

const WS_URL = `${import.meta.env.VITE_WS_BASE}`;

export function createNotesWebSocket(
  noteId: string,
  onUpdate: (msg: NoteUpdateMessageType) => void,
  onConnectionChange?: (connected: boolean) => void,
) {
  let subscription: StompSubscription | null = null;

  const client = new Client({
    // brokerURL: `ws://localhost:8080/ws`,
    brokerURL: `${WS_URL}/ws`,
    reconnectDelay: 5000,
    onConnect: () => {
      console.log("WebSocket connected");
      onConnectionChange?.(true);

      subscription = client.subscribe(`/topic/note/${noteId}`, (message) => {
        const data: NoteUpdateMessageType = JSON.parse(message.body);
        onUpdate(data);
      });
    },
    onDisconnect: () => {
      console.log("WebSocket disconnected");
      onConnectionChange?.(false);
      subscription?.unsubscribe();
    },
    debug: (str) => {
      console.log("Debug WebSocket", str);
    },
  });

  return client;
}

export function sendNoteUpdate(
  client: Client,
  noteId: string,
  title: string,
  content: string,
) {
  if (!client.connected) {
    console.error("WebSocket is not connected. Cannot send update.");
    return;
  }
  console.log("Sending update", { noteId, title, content });
  client.publish({
    destination: `/app/note/${noteId}/edit`,
    body: JSON.stringify({ title, content, patch: content }),
  });
}

export { GameRoom } from "./game-room";

const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateRoomCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  }
  return code;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "tv-games" });
    }

    if (url.pathname === "/api/rooms" && request.method === "POST") {
      const roomCode = generateRoomCode();
      console.log(JSON.stringify({ event: "room_created", roomCode }));
      return Response.json({ roomCode });
    }

    const wsMatch = url.pathname.match(/^\/api\/rooms\/([A-Za-z0-9]{4,8})\/ws$/);
    if (wsMatch) {
      const roomCode = wsMatch[1].toUpperCase();
      const stub = env.GAME_ROOM.getByName(roomCode);
      const forwardUrl = new URL(request.url);
      forwardUrl.searchParams.set("code", roomCode);
      return stub.fetch(new Request(forwardUrl.toString(), request));
    }

    const infoMatch = url.pathname.match(/^\/api\/rooms\/([A-Za-z0-9]{4,8})$/);
    if (infoMatch) {
      const roomCode = infoMatch[1].toUpperCase();
      const stub = env.GAME_ROOM.getByName(roomCode);
      const forwardUrl = new URL(request.url);
      forwardUrl.searchParams.set("code", roomCode);
      return stub.fetch(new Request(forwardUrl.toString(), request));
    }

    return new Response("Not Found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;

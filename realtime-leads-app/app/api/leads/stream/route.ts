import { NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  const stream = new ReadableStream({
    start(controller) {
      // store controller globally to push lead events later
      globalThis.sseController = controller;

      // Send initial message (connection success)
      controller.enqueue(new TextEncoder().encode(`data: connected\n\n`));
    },
    cancel() {
      console.log("SSE client disconnected");
      globalThis.sseController = null;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
};

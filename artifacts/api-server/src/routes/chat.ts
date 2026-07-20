import { Router, type IRouter, type Request, type Response } from "express";

const router: IRouter = Router();

// Simple in-memory rate limiter
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  timestamps.push(now);
  hits.set(ip, timestamps);
  return timestamps.length > MAX_REQUESTS;
}

function mockReply(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("python") || p.includes("sorting")) {
    return "Ini contoh kode Python untuk bubble sort:\n\n```python\ndef bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(n - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr\n\nprint(bubble_sort([5, 2, 9, 1, 5, 6]))\n```\n\nKompleksitas waktunya O(n²), cocok untuk data kecil. Mau saya bandingkan dengan algoritma sorting yang lebih efisien seperti QuickSort atau MergeSort?";
  }
  if (p.includes("website") || p.includes("landing")) {
    return "Baik, berikut struktur dasar landing page yang bisa kamu pakai:\n\n```html\n<!DOCTYPE html>\n<html lang=\"id\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>Toko Online</title>\n</head>\n<body>\n  <section class=\"hero\">\n    <h1>Nama Toko</h1>\n    <p>Tagline singkat produkmu</p>\n    <button>Belanja Sekarang</button>\n  </section>\n  <section class=\"products\">\n    <!-- Daftar produk -->\n  </section>\n</body>\n</html>\n```\n\nMau saya lanjutkan dengan bagian produk, cart, dan footer-nya juga?";
  }
  if (p.includes("bug") || p.includes("perbaiki") || p.includes("error")) {
    return "Silakan tempel kode yang bermasalah beserta pesan error-nya, saya bantu telusuri penyebabnya baris per baris.\n\nBeberapa penyebab umum bug:\n- **Null/undefined** — variabel belum diinisialisasi\n- **Off-by-one** — indeks array mulai dari 0\n- **Async/await** — lupa `await` pada Promise\n- **Typo** — nama variabel atau fungsi salah ketik";
  }
  if (p.includes("ai") || p.includes("kecerdasan buatan")) {
    return "**AI (Artificial Intelligence)** adalah cabang ilmu komputer yang membangun sistem untuk meniru kemampuan kognitif manusia.\n\nBagaimana cara kerjanya?\n\n1. **Machine Learning** — sistem belajar dari data tanpa diprogram eksplisit\n2. **Deep Learning** — menggunakan jaringan saraf tiruan berlapis\n3. **LLM** — model bahasa besar seperti yang menjalankan Moestika AI\n\nAda cabang tertentu yang mau kamu pelajari lebih dalam?";
  }
  return "Halo! Saya **Moestika AI**, asisten AI modern untuk coding, menulis, dan analisis.\n\nSaat ini saya berjalan dalam mode demo. Untuk menghubungkan ke model AI sungguhan, konfigurasikan `OPENCODE_API_KEY` di environment.\n\nAda yang bisa saya bantu hari ini? 😊";
}

function streamMockReply(text: string, res: Response): void {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no",
  });

  let i = 0;
  const CHUNK_SIZE = 3;

  const tick = () => {
    if (i >= text.length) {
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }
    const chunk = text.slice(i, i + CHUNK_SIZE);
    i += CHUNK_SIZE;
    res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
    setTimeout(tick, 18);
  };

  tick();
}

router.post("/chat", async (req: Request, res: Response) => {
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ?? "local";

  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Terlalu banyak permintaan. Coba lagi sebentar." });
    return;
  }

  const { messages, modelId, temperature, topP, maxTokens } = req.body ?? {};

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "Payload tidak valid." });
    return;
  }

  const apiKey = process.env["OPENCODE_API_KEY"];
  const baseUrl = process.env["OPENCODE_BASE_URL"];

  if (!apiKey || !baseUrl) {
    const lastUserMsg = [...messages].reverse().find((m: { role: string }) => m.role === "user");
    const text = mockReply(lastUserMsg?.content ?? "");
    streamMockReply(text, res);
    return;
  }

  // Proxy to real AI endpoint
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelId,
        messages,
        temperature,
        top_p: topP,
        max_tokens: maxTokens,
        stream: true,
      }),
      signal: controller.signal,
    });

    if (!upstream.ok || !upstream.body) {
      res.status(502).json({ error: "Model sedang tidak tersedia." });
      return;
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    });

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(decoder.decode(value, { stream: true }));
    }

    res.end();
  } catch {
    res.status(504).json({ error: "Waktu permintaan habis." });
  } finally {
    clearTimeout(timeout);
  }
});

export default router;

import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const app = express();
app.use(express.json({ limit: "1mb" }));

const STUDIO_RULES = `
ASDIVA AI AFFILIATE STUDIO

TUJUAN:
Satu produk menghasilkan 5 video affiliate.
Setiap video 20 detik, terdiri dari 2 scene x 10 detik.

LIMA SUDUT PENJUALAN:

1. Curiosity hook.
2. Problem dan solution.
3. Product details showcase.
4. Lifestyle dan daily use.
5. Buying reasons dan purchase trigger.

OUTPUT:
Setiap video memiliki konsep, VO scene 1 dan 2,
serta prompt video scene 1 dan 2 secara terpisah.
Total 10 prompt untuk 5 video.

GAYA:
Bahasa Indonesia.
Suara perempuan dewasa.
Ceplas-ceplos, ekspresif, percaya diri dan persuasif.
Natural, cepat tetapi jelas.
Tanpa salam pembuka.
Dialog dimulai tepat pada detik 0.
VO harus muat dalam 10 detik per scene.

VISUAL:
Vertikal 9:16, realistis, gaya TikTok UGC.
Tanpa musik, teks dan watermark.
Produk harus identik dengan foto referensi.
Pertahankan warna, motif, bentuk, desain dan detail produk.
Jangan mengarang spesifikasi atau manfaat.

MODE FASHION:
Scene 1 memakai produk dan membuka kemasan.
Scene 2 memakai produk, tangan kosong, memperagakan detail.

MODE MUKENA:
Scene 1 memakai pakaian harian muslimah dan hijab,
membuka kemasan serta memperlihatkan mukena.
Scene 2 sudah memakai mukena yang sama dan memperagakannya.

MODE HOME LIVING:
Scene 1 membuka kemasan produk.
Scene 2 produk ditempatkan dan didemonstrasikan
di lokasi penggunaan yang realistis.

KONTINUITAS:
Pertahankan model, wajah, lokasi, pencahayaan
dan latar antar-scene.
Hijab fashion muslimah harus menutup leher,
tenggorokan, tulang selangka dan dada bagian atas.

PENJUALAN:
Gunakan kebutuhan nyata pembeli.
Jangan hanya mengatakan produk bagus atau cantik.
Jangan mengarang harga, stok, promo, testimoni
atau klaim viral.
Gunakan CTA yang relevan.
`;

function createServer() {
const server = new McpServer({
name: "ASDIVA AI Affiliate Studio",
version: "1.0.0"
});

server.registerTool(
"get_studio_rules",
{
title: "ASDIVA Studio Rules",
description: "Ambil aturan resmi ASDIVA sebelum membuat konten affiliate.",
inputSchema: {}
},
async () => ({
content: [{ type: "text", text: STUDIO_RULES }]
})
);

server.registerTool(
"generate_five_vt_outline",
{
title: "Generate 5 Affiliate Videos",
description: "Buat kerangka lima video affiliate dengan sudut penjualan berbeda dari satu produk.",
inputSchema: {
productName: z.string(),
category: z.enum(["fashion", "mukena", "home_living"]),
productDetails: z.string(),
buyerNeed: z.string().optional()
}
},
async ({ productName, category, productDetails, buyerNeed }) => {
const angles = [
"Curiosity hook",
"Problem → solution",
"Product details showcase",
"Lifestyle / daily use",
"Buying reasons / purchase trigger"
];

  const result = {
    productName,
    category,
    productDetails,
    buyerNeed: buyerNeed || "Identifikasi dari detail produk.",
    duration: "20 detik",
    scenes: "2 scene x 10 detik",
    concepts: angles.map((angle, index) => ({
      video: index + 1,
      angle,
      scene1: "Hook dan visual pembuka.",
      scene2: "Detail produk, manfaat dan CTA.",
      output: [
        "VO Scene 1",
        "VO Scene 2",
        "Prompt Scene 1",
        "Prompt Scene 2"
      ]
    })),
    instruction: "Kembangkan menjadi 5 video lengkap menggunakan aturan ASDIVA. Jangan mengarang fakta produk."
  };

  return {
    content: [{
      type: "text",
      text: JSON.stringify(result, null, 2)
    }]
  };
}

);

return server;
}

app.get("/", (_req, res) => {
res.json({
name: "ASDIVA AI Affiliate Studio",
status: "online",
endpoint: "/mcp"
});
});

app.post("/mcp", async (req, res) => {
const server = createServer();

const transport = new StreamableHTTPServerTransport({
sessionIdGenerator: undefined,
enableJsonResponse: true
});

res.on("close", () => {
void transport.close();
void server.close();
});

try {
await server.connect(transport);
await transport.handleRequest(req, res, req.body);
} catch (error) {
console.error("MCP error:", error);
if (!res.headersSent) {
res.status(500).json({ error: "MCP server error" });
}
}
});

app.get("/mcp", (_req, res) => {
res.sendStatus(405);
});

app.delete("/mcp", (_req, res) => {
res.sendStatus(405);
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, "0.0.0.0", () => {
console.log("ASDIVA MCP running on port " + PORT);
});

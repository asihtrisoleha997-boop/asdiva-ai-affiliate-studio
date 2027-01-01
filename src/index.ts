import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { z } from "zod/v4";
import type { Request, Response } from "express";

const server = new McpServer({
name: "ASDIVA AI Affiliate Studio",
version: "1.0.0"
});

const STUDIO_RULES = `
ASDIVA AI AFFILIATE STUDIO

TUJUAN:
Satu produk menghasilkan 5 video affiliate yang berbeda.
Setiap video berdurasi 20 detik, terdiri dari 2 scene.
Setiap scene berdurasi 10 detik.

LIMA SUDUT PENJUALAN:

1. Curiosity hook: membangun rasa penasaran.
2. Problem-solution: masalah pembeli dan solusi produk.
3. Product showcase: detail dan keunggulan produk.
4. Lifestyle: penggunaan produk dalam keseharian.
5. Buying trigger: alasan relevan untuk membeli.

OUTPUT SETIAP VIDEO:

- Konsep dan sudut penjualan.
- VO Scene 1 dan Scene 2.
- Prompt video Scene 1 dan Scene 2 secara terpisah.
- Total 10 prompt untuk 5 video.

GAYA VO:
Bahasa Indonesia.
Suara perempuan dewasa.
Ceplas-ceplos, ekspresif, percaya diri, persuasif.
Natural, cepat tetapi jelas.
Tidak mendayu-dayu dan tidak memakai sapaan pembuka.
Dialog dimulai tepat pada detik 0.
Setiap VO harus muat dalam 10 detik dan tidak terpotong.

VISUAL:
Video vertikal 9:16.
Realistis, gaya TikTok UGC.
Tanpa musik, teks, dan watermark.
Produk harus sama dengan foto referensi.
Jangan mengubah warna, motif, bentuk, desain, bahan, atau detail produk.
Gunakan color lock universal sesuai foto.
Jangan mengarang spesifikasi atau manfaat.

MODE:
FASHION:
Scene 1 model memakai produk dan membuka kemasan.
Scene 2 model memakai produk, tangan kosong, memperagakan detail pakaian.

MUKENA:
Scene 1 model memakai pakaian harian muslimah dan hijab, membuka kemasan serta memperlihatkan mukena.
Scene 2 model sudah memakai mukena yang sama dan memperagakannya.

HOME LIVING:
Scene 1 membuka kemasan dan memperlihatkan produk.
Scene 2 produk berada di tempat penggunaan yang realistis dan sedang didemonstrasikan.

KONTINUITAS:
Pertahankan model, wajah, lokasi, pencahayaan, dan latar antar-scene.
Untuk fashion muslimah, hijab harus menutup leher, tenggorokan, tulang selangka, dan dada bagian atas.
Gunakan hijab segi empat voal yang ditata manual, bukan hijab instan.

ATURAN PENJUALAN:
Gunakan kebutuhan nyata pembeli.
Jangan hanya mengatakan produk bagus atau cantik.
Jelaskan manfaat berdasarkan informasi yang tersedia.
Jangan mengarang harga, stok, promo, testimoni, atau klaim viral.
CTA harus alami dan relevan.
`;

server.registerTool(
"get_studio_rules",
{
title: "ASDIVA Studio Rules",
description: "Ambil seluruh aturan resmi ASDIVA AI Affiliate Studio sebelum membuat konten affiliate.",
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
description: "Buat kerangka lima video affiliate berbeda dari satu produk. Gunakan fakta produk yang diberikan. Jangan mengarang spesifikasi.",
inputSchema: {
productName: z.string().describe("Nama produk"),
category: z.enum(["fashion", "mukena", "home_living"]).describe("Kategori produk"),
productDetails: z.string().describe("Detail dan spesifikasi produk yang diketahui"),
buyerNeed: z.string().optional().describe("Masalah atau kebutuhan calon pembeli")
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
  buyerNeed: buyerNeed || "Identifikasi dari detail produk tanpa mengarang.",
  videoDuration: "20 detik",
  sceneStructure: "2 scene x 10 detik",
  concepts: angles.map((angle, index) => ({
    video: index + 1,
    angle,
    scene1: "Hook relevan dan visual pembuka.",
    scene2: "Detail produk, manfaat nyata, dan CTA.",
    requiredOutput: [
      "VO scene 1",
      "VO scene 2",
      "Prompt video scene 1",
      "Prompt video scene 2"
    ]
  })),
  instruction: "Gunakan aturan ASDIVA. Kembangkan setiap konsep menjadi VO dan prompt lengkap. Semua fakta harus sesuai informasi produk."
};

return {
  content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
};

}
);

const app = createMcpExpressApp();

app.get("/", (_req: Request, res: Response) => {
res.json({
name: "ASDIVA AI Affiliate Studio",
status: "online",
endpoint: "/mcp"
});
});

app.post("/mcp", async (req: Request, res: Response) => {
const transport = new StreamableHTTPServerTransport({
sessionIdGenerator: undefined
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

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, "0.0.0.0", () => {
console.log("ASDIVA MCP Server running on port " + PORT);
});

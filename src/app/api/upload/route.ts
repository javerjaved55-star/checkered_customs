import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

// Customer artwork and design mockups go to Vercel Blob; the order links to them.
// Connect a *public* Blob store to the Vercel project to switch uploads on.
const TYPES = [
  "image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf",
  "application/postscript", "application/illustrator", "application/eps", "image/x-eps", "application/octet-stream",
];

export async function GET() {
  return Response.json({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) });
}

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^(artwork|mockups)\/[\w.\- ]+$/.test(pathname)) throw new Error("Invalid upload path");
        return { allowedContentTypes: TYPES, maximumSizeInBytes: 25 * 1024 * 1024, addRandomSuffix: true };
      },
    });
    return Response.json(json);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}

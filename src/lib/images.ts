import "server-only";
import { prisma } from "./db";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Detect image type from magic bytes — never trust the client-supplied MIME type. */
export function sniffImage(buf: Uint8Array): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) return "image/webp";
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return "image/gif";
  return null;
}

export async function storeImage(file: File) {
  if (file.size > MAX_IMAGE_BYTES) throw new Error("too_large");
  const buf = new Uint8Array(await file.arrayBuffer());
  const mime = sniffImage(buf);
  if (!mime) throw new Error("bad_type");
  return prisma.storedImage.create({ data: { mime, size: buf.length, data: Buffer.from(buf) }, select: { id: true } });
}

/** Remove images no longer referenced by any product or banner. */
export async function deleteOrphanImages(ids: string[]) {
  if (!ids.length) return;
  await prisma.storedImage.deleteMany({ where: { id: { in: ids }, products: { none: {} }, banners: { none: {} } } });
}

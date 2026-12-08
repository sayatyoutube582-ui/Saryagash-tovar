import { getAdminForApi } from "@/lib/auth";
import { json, sameOrigin } from "@/lib/http";
import { storeImage } from "@/lib/images";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  const admin = await getAdminForApi();
  if (!admin) return json({ error: "unauthorized" }, 401);
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!(file instanceof File)) return json({ error: "no_file" }, 400);
  try {
    const img = await storeImage(file);
    return json({ id: img.id, url: `/api/images/${img.id}` });
  } catch (e) {
    return json({ error: (e as Error).message }, 400);
  }
}

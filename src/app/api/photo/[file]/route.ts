import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSupabaseAdmin, PHOTO_BUCKET } from "@/lib/supabase";

const LOCAL_PHOTOS_DIR = path.join(process.cwd(), "data", "photos");
const SAFE_NAME = /^[a-zA-Z0-9_-]+\.jpg$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;

  if (!SAFE_NAME.test(file)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).download(file);
    if (error || !data) {
      return new NextResponse("Not found", { status: 404 });
    }
    const buf = await data.arrayBuffer();
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=86400",
      },
    });
  }

  try {
    const buf = await readFile(path.join(LOCAL_PHOTOS_DIR, file));
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}

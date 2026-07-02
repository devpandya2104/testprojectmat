import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getSupabaseAdmin, PHOTO_BUCKET } from "../src/lib/supabase";

const PHOTOS_DIR = path.join(__dirname, "..", "data", "photos");

async function main() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env");
    process.exit(1);
  }

  const { data: buckets } = await supabase.storage.listBuckets();
  if (!buckets?.some((b) => b.name === PHOTO_BUCKET)) {
    const { error } = await supabase.storage.createBucket(PHOTO_BUCKET, { public: false });
    if (error) throw error;
    console.log(`Created private bucket "${PHOTO_BUCKET}"`);
  }

  const files = readdirSync(PHOTOS_DIR).filter((f) => f.endsWith(".jpg"));
  console.log(`Uploading ${files.length} photos...`);

  let done = 0;
  for (const file of files) {
    const buf = readFileSync(path.join(PHOTOS_DIR, file));
    const { error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(file, buf, { contentType: "image/jpeg", upsert: true });
    if (error) {
      console.error(`Failed: ${file}`, error.message);
    } else {
      done++;
      if (done % 50 === 0) console.log(`${done}/${files.length}`);
    }
  }

  console.log(`Done. Uploaded ${done}/${files.length} photos.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

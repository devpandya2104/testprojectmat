import "dotenv/config";
import { getSupabaseAdmin, PHOTO_BUCKET } from "../src/lib/supabase";

async function main() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env");
    process.exit(1);
  }

  const { data: files, error: listError } = await supabase.storage.from(PHOTO_BUCKET).list("", {
    limit: 1000,
  });
  if (listError) throw listError;
  if (!files || files.length === 0) {
    console.log("Bucket already empty.");
    return;
  }

  const names = files.map((f) => f.name);
  const { error } = await supabase.storage.from(PHOTO_BUCKET).remove(names);
  if (error) throw error;
  console.log(`Removed ${names.length} files from "${PHOTO_BUCKET}".`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

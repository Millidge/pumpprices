import fs from "fs";
import path from "path";

const FILE_URL = "PASTE_YOUR_LINK_HERE";
const OUTPUT_PATH = path.join(process.cwd(), "data/fuel.csv");

async function downloadFuel() {
  try {
    console.log("⬇️ Starting download...");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000); // 20s timeout

    const res = await fetch(FILE_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      console.error("❌ Failed:", res.status, res.statusText);
      return;
    }

    console.log("📦 Downloading file...");

    const buffer = await res.arrayBuffer();

    fs.writeFileSync(OUTPUT_PATH, Buffer.from(buffer));

    console.log("✅ Fuel data saved to data/fuel.csv");
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

downloadFuel();
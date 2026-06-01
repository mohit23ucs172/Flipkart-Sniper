import https from "https";
import { request } from "node:https";




function httpsGet(url: string, headers: Record<string, string>): Promise<string> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const options = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method: "GET",
      headers,
      rejectUnauthorized: false, // bypass SSL interception
    };

    const req = request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve(data));
    });

    req.on("error", reject);
    req.end();
  });
}


const CUELINKS_PUB_ID = process.env.CUELINKS_PUB_ID ?? "";
console.error("CUELINKS_PUB_ID value:", CUELINKS_PUB_ID);

export async function toAffiliateUrl(rawUrl: string): Promise<string> {
  try {
    if (!CUELINKS_PUB_ID || CUELINKS_PUB_ID === "placeholder") {
      console.warn("Cuelinks pub ID not set — returning raw URL");
      return rawUrl;
    }

    const affiliateUrl = `https://www.cuelinks.com/clk/l/?pub_id=${CUELINKS_PUB_ID}&url=${encodeURIComponent(rawUrl)}`;

    return affiliateUrl;

  } catch (err) {
    console.warn(`Affiliate URL conversion failed: ${(err as Error).message}`);
    return rawUrl;
  }
}
const CUELINKS_PUB_ID = process.env.CUELINKS_PUB_ID ?? "";
const CUELINKS_API_KEY = process.env.CUELINKS_API_KEY ?? "";

export async function toAffiliateUrl(rawUrl: string): Promise<string> {
  try {
    if (!CUELINKS_PUB_ID || !CUELINKS_API_KEY) {
      console.warn("Cuelinks credentials not set — returning raw URL");
      return rawUrl;
    }

    const apiUrl = `https://cuelinks.com/api/v1/convert?url=${encodeURIComponent(rawUrl)}&pub_id=${CUELINKS_PUB_ID}&api_key=${CUELINKS_API_KEY}`;

    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.affiliate_url) {
      return data.affiliate_url;
    }

    // Fallback to raw URL if conversion fails
    return rawUrl;

  } catch (err) {
    console.warn(`Affiliate URL conversion failed: ${(err as Error).message}`);
    return rawUrl;
  }
}
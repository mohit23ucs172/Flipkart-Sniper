// src/worker.ts

import cron from "node-cron";
import { getActiveSnipes, markTriggered } from "./database.js";
import { scrapePrice } from "./scraper.js";
import { sendNotification } from "./notify.js";

async function runSniperCycle(): Promise<void> {
  console.log(`[${new Date().toISOString()}] Sniper cycle starting...`);

  const snipes = await getActiveSnipes();
  console.log(`Found ${snipes.length} active snipes`);

  // Process sequentially — parallel requests WILL get you blocked by Flipkart
  for (const snipe of snipes) {
    try {
      // Human-like delay between requests
      await new Promise((r) => setTimeout(r, 3000 + Math.random() * 4000));

      const result = await scrapePrice(snipe.product_url);

      if (result.error) {
        console.warn(`[${snipe.id}] Scrape error: ${result.error}`);
        continue;
      }

      if (result.outOfStock) {
        console.log(`[${snipe.id}] Out of stock — skipping`);
        continue;
      }

      const livePrice = result.price!;
      console.log(`[${snipe.id}] Live: ₹${livePrice} | Target: ₹${snipe.target_price}`);

      if (livePrice <= snipe.target_price) {
        console.log(`[${snipe.id}] TRIGGERED — sending notification`);

        await markTriggered(snipe.id, livePrice);

        await sendNotification({
          contact: snipe.user_contact,
          contactType: snipe.contact_type,
          livePrice,
          targetPrice: snipe.target_price,
          affiliateUrl: snipe.affiliate_url, // The link they click = your commission
        });
      }
    } catch (err) {
      console.error(`[${snipe.id}] Worker error: ${(err as Error).message}`);
    }
  }

  console.log("Sniper cycle complete");
}

// Run every 30 minutes — balance between freshness and not getting banned
cron.schedule("*/30 * * * *", runSniperCycle);

// Also run immediately on startup
runSniperCycle();
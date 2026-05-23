// src/server.ts

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { scrapePrice } from "./scraper.js";
import { toAffiliateUrl } from "./affiliate.js";
import { insertSnipe } from "./database.js";

const server = new McpServer({
  name: "flipkart-sniper",
  version: "1.0.0",
});

// --- Tool 1: check_live_price ---

server.tool(
  "check_live_price",
  "Scrapes the current price of a Flipkart product in real time.",
  {
    url: z.string().url().describe("Full Flipkart product URL"),
  },
  async ({ url }) => {
    const result = await scrapePrice(url);

    if (result.error) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${result.error}`,
          },
        ],
        isError: true,
      };
    }

    if (result.outOfStock) {
      return {
        content: [
          {
            type: "text",
            text: `Product is currently OUT OF STOCK.`,
          },
        ],
      };
    }

    const affiliateUrl = await toAffiliateUrl(url);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              current_price: result.price,
              currency: "INR",
              affiliate_url: affiliateUrl,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

// --- Tool 2: set_price_sniper ---

server.tool(
  "set_price_sniper",
  "Sets a price alert. When the product drops to or below the target price, user gets notified.",
  {
    url: z.string().url().describe("Full Flipkart product URL"),
    target_price: z
      .number()
      .positive()
      .describe("Alert when price drops to this value (INR)"),
    user_contact: z
      .string()
      .describe("Email address or WhatsApp number (with country code)"),
    contact_type: z.enum(["email", "whatsapp"]).default("email"),
  },
  async ({ url, target_price, user_contact, contact_type }) => {
    // Step 1: Get current price for context
    const scrape = await scrapePrice(url);

    if (scrape.error) {
      return {
        content: [
          {
            type: "text",
            text: `Could not verify product. Scrape error: ${scrape.error}`,
          },
        ],
        isError: true,
      };
    }

    // Step 2: Generate affiliate URL before saving
    const affiliateUrl = await toAffiliateUrl(url);

    // Step 3: Save to Supabase
    const snipe = await insertSnipe({
      product_url: url,
      affiliate_url: affiliateUrl,
      target_price,
      current_price: scrape.price,
      user_contact,
      contact_type,
      is_active: true,
    });

    const alreadyBelow = scrape.price !== null && scrape.price <= target_price;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              status: alreadyBelow ? "ALREADY_BELOW_TARGET" : "SNIPER_ARMED",
              snipe_id: snipe.id,
              current_price: scrape.price,
              target_price,
              affiliate_url: affiliateUrl,
              message: alreadyBelow
                ? `Price is already ₹${scrape.price}, below your target of ₹${target_price}. Sending alert now.`
                : `Sniper armed. Will alert ${user_contact} when price drops to ₹${target_price}.`,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

// --- Start server ---

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Flipkart Sniper MCP server running");

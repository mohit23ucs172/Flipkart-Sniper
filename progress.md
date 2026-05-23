# Flipkart Sniper — Build Progress

## Project Info
- **Project:** Flipkart Price Sniper MCP Bot
- **Stack:** Node.js, TypeScript, Playwright, Supabase, Nodemailer
- **Started:** May 2026
- **Location:** `C:/Users/mohit/Desktop/Project0/Flipkart-sniper`

---

## Completed

### Infrastructure
- [x] Project folder created
- [x] `package.json` configured with `"type": "module"`
- [x] `tsconfig.json` configured (NodeNext module resolution)
- [x] `.gitignore` created
- [x] All npm packages installed
- [x] Playwright Chromium browser installed

### Source Files
- [x] `src/affiliate.ts` — Flipkart affiliate URL generator
- [x] `src/database.ts` — Supabase client + CRUD functions
- [x] `src/scraper.ts` — Playwright stealth scraper
- [x] `src/notify.ts` — Email + WhatsApp notifications (SSL fix applied)
- [x] `src/server.ts` — MCP server with 2 tools
- [x] `src/worker.ts` — Background cron job (runs every 30 min)

### Database
- [x] Supabase project created (South Asia Mumbai)
- [x] `snipes` table created with all columns
- [x] Index created on `is_active`
- [x] Database connection tested and confirmed working

### Email
- [x] Gmail App Password created
- [x] SSL certificate error fixed (`rejectUnauthorized: false`)
- [x] Email send tested and confirmed working

### Scraper
- [x] Stealth headers configured
- [x] `navigator.webdriver` override applied
- [x] Price selector updated for Flipkart's May 2026 UI
- [x] Fixed: scraper was picking similar product prices instead of main product
- [x] Fix: parent class `_1psv1zedr` used to identify main product price container
- [x] Live price scraping confirmed working

### MCP Server
- [x] `check_live_price` tool implemented
- [x] `set_price_sniper` tool implemented
- [x] Server builds and runs without errors
- [x] Worker runs and connects to Supabase

---

## In Progress

### Scraper Accuracy
- [ ] Confirm `₹21,495` is returned for the Diesel watch test URL
- [ ] Test with 2-3 more product URLs to confirm consistency

---

## Pending

### Affiliate Setup
- [ ] Register at affiliate.flipkart.com
- [ ] Get Affiliate ID and Channel ID
- [ ] Add to `.env` — `FLIPKART_AFFILIATE_ID` and `FLIPKART_AFFILIATE_CHANNEL`

### Claude Desktop Integration
- [ ] Install Claude Desktop
- [ ] Add MCP server config to `claude_desktop_config.json`
- [ ] Test `check_live_price` tool from Claude chat
- [ ] Test `set_price_sniper` tool from Claude chat

### End-to-End Test
- [ ] Insert a test snipe manually into Supabase
- [ ] Set target price above current price to trigger immediately
- [ ] Confirm worker detects it and sends email notification
- [ ] Confirm affiliate link arrives in email

### Production Deployment (Optional)
- [ ] Deploy worker to a VPS or cloud function so it runs 24/7
- [ ] Options: Railway, Render, DigitalOcean, or a cheap VPS
- [ ] Set up uptime monitoring for the worker process

---

## Known Issues Fixed
| Issue | Fix Applied |
|-------|-------------|
| PowerShell `cat` command corrupted files | Recreated all files manually in VS Code |
| `tsconfig.json` had bash text instead of JSON | Cleared and repasted clean JSON |
| `dotenv` not loading — Supabase keys missing | Added `import "dotenv/config"` to `database.ts` |
| Gmail SSL error — self-signed certificate | Added `tls: { rejectUnauthorized: false }` |
| Flipkart price selector outdated | Updated to `v1zwn21l` class (May 2026) |
| Scraper returning similar product price | Fixed using parent class `_1psv1zedr` to isolate main product price |

---

## Current `.env` Status
| Variable | Status |
|----------|--------|
| `SUPABASE_URL` | Done |
| `SUPABASE_SERVICE_KEY` | Done |
| `SMTP_USER` | Done |
| `SMTP_PASS` | Done |
| `FLIPKART_AFFILIATE_ID` | Pending — awaiting approval |
| `FLIPKART_AFFILIATE_CHANNEL` | Pending — awaiting approval |
| `TWILIO_ACCOUNT_SID` | Optional — not set up yet |
| `TWILIO_AUTH_TOKEN` | Optional — not set up yet |
| `TWILIO_WHATSAPP_NUMBER` | Optional — not set up yet |

---

## Next Steps (in order)
1. Confirm scraper returns `₹21,495` for test URL
2. Connect MCP server to Claude Desktop
3. Do a full end-to-end test via Claude chat
4. Apply for Flipkart Affiliate account
5. Deploy worker to cloud so it runs 24/7












node -e "import('./dist/scraper.js').then(({ scrapePrice }) => { scrapePrice('https://www.flipkart.com/apple-macbook-neo-a18-pro-2026-pro-8-gb-256-gb-ssd-tahoe-mhfd4hn-a/p/itm31e1db14c31e1?pid=COMHH8C56MMKZBM4&lid=LSTCOMHH8C56MMKZBM4GRZJKN&marketplace=FLIPKART&q=macbook&store=6bo%2Fb5g&srno=s_1_1&otracker=AS_QueryStore_OrganicAutoSuggest_2_3_na_na_ps&otracker1=AS_QueryStore_OrganicAutoSuggest_2_3_na_na_ps&fm=organic&iid=5704c13d-bf0c-47a7-a08c-46f63df6977b.COMHH8C56MMKZBM4.SEARCH&ppt=dynamic&ppn=dynamic&ssid=oww0ypz6gg0000001778812900657&qH=864faee128623e2f&ov_redirect=true').then(result => { console.log('Product 1:', JSON.stringify(result, null, 2)); }); });"

node -e "import('./dist/scraper.js').then(({ scrapePrice }) => { scrapePrice('PASTE_URL_2_HERE').then(result => { console.log('Product 2:', JSON.stringify(result, null, 2)); }); });"
---
name: Shopify Storefront Setup — Sweet Agitator dev store
description: Lessons from seeding + connecting the Replit Shopify dev store for the Sweet Agitator storefront project.
---

## Storefront API token
The OpenInt `/api/v2/connection` endpoint returned empty items even though `searchIntegrations('shopify-store')` showed status `added`. Workaround: create a Storefront token directly via the Admin API mutation `storefrontAccessTokenCreate`, then store as env vars `SHOPIFY_SHOP_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN`. The Storefront client now checks env vars first before fetching connection settings.

**Why:** The OpenInt connection proxy doesn't surface `storefront_access_token` in `items[0].settings` for this Shopify connector version — the field is either not provisioned or requires a different endpoint. The Admin API is the reliable path for minting Storefront tokens on dev stores.

## Seeding products — correct mutation flow
Shopify 2026-04 Admin API: when you call `productCreate` with `productOptions`, Shopify **auto-creates all variant permutations immediately**. Do NOT then call `productVariantsBulkCreate` — variants already exist and you'll get "variant already exists" errors.

**Correct flow:**
1. `productCreate` (options + images) → product shell + all variants auto-created
2. `productVariantsBulkUpdate` with `inventoryPolicy: "CONTINUE"` to set prices (do NOT pass `inventoryQuantities` here — causes "can only be provided for new variants" error)
3. `publishablePublish`

**Why:** `productVariantsBulkCreate` is for adding variants to products that already have a fixed option set; `productVariantsBulkUpdate` is for modifying auto-generated variants.

## Smart Collections visibility in Storefront API
Creating Smart Collections via Admin API and publishing to "Online Store" is NOT sufficient for the Storefront API to return them. Collections (and products) must also be published to the **"Replit"** publication (`name: "Replit"`) — this is the Sales Channel publication associated with the Storefront token.

**How to apply:** After any bulk catalog operation, run `publish-to-replit.mjs` to ensure all products and collections are published to the Replit publication.

## Dev store shop details
- Shop domain: `implicit-ostrich-z2qzne.myshopify.com`
- Location: `Shop location` (gid://shopify/Location/87608721579)
- Publications: Online Store (200708718763), Shop, Point of Sale, Replit (201239396523)
- Storefront token stored as `SHOPIFY_STOREFRONT_ACCESS_TOKEN` env var

## Collections created
- `frontpage` — Home page (default)
- `the-drop` — 15 products tagged `current-drop`
- `nokings` — 13 products tagged `#NOKINGS`
- `royal-circus` — 13 products tagged `Supreme Circus`
- `core-collection` — 23 products tagged `core collection`

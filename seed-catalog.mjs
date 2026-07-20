/**
 * Sweet Agitator catalog seed
 * Run: node seed-catalog.mjs
 *
 * Correct flow (Shopify auto-creates all variant combos on productCreate):
 *   1. productCreate with productOptions → Shopify creates all variant permutations
 *   2. Query created variants, match to CSV rows by option values
 *   3. productVariantsBulkUpdate — set prices + inventory inline
 *   4. publishablePublish
 */
import { readFileSync } from "fs";

const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
const token = process.env.REPL_IDENTITY
  ? `repl ${process.env.REPL_IDENTITY}`
  : process.env.WEB_REPL_RENEWAL
    ? `depl ${process.env.WEB_REPL_RENEWAL}`
    : null;

if (!hostname || !token) { console.error("Missing connector env"); process.exit(1); }

const protocol = hostname.startsWith("localhost") ? "http" : "https";
const adminPath = "/admin/api/2026-04/graphql.json";

async function shopifyAdmin(query, variables = {}) {
  const resp = await fetch(`${protocol}://${hostname}/api/v2/proxy${adminPath}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Replit-Token": token, "Connector-Name": "shopify-store" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await resp.text();
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error(`Non-JSON (${resp.status}): ${text.slice(0,200)}`); }
  if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${text.slice(0,200)}`);
  if (parsed?.errors?.length) throw new Error(`GQL: ${JSON.stringify(parsed.errors).slice(0,300)}`);
  return parsed.data;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function resolveIds() {
  const [locData, pubData] = await Promise.all([
    shopifyAdmin(`query { locations(first:1) { nodes { id name } } }`),
    shopifyAdmin(`query { publications(first:20) { nodes { id name } } }`),
  ]);
  const loc = locData?.locations?.nodes?.[0];
  if (!loc) throw new Error("No location");
  const pubs = pubData?.publications?.nodes ?? [];
  const pub = pubs.find(p => /replit|online store/i.test(p.name)) ?? pubs[0];
  if (!pub) throw new Error("No publication");
  console.log(`  📍 ${loc.name}  📢 ${pub.name}\n`);
  return { locationId: loc.id, publicationId: pub.id };
}

// Step 1: Create product shell — Shopify auto-creates all variant combos from options
async function createProductShell(product) {
  const opt1Name = product.option1Name || "Size";
  const opt2Name = product.option2Name || "Color";
  const hasOpt2 = product.variants.some(v => v.opt2);

  const opt1Values = [...new Set(product.variants.filter(v => v.opt1).map(v => v.opt1))];
  const opt2Values = [...new Set(product.variants.filter(v => v.opt2).map(v => v.opt2))];

  // If no options in CSV, treat as single-variant
  const productOptions = opt1Values.length
    ? [
        { name: opt1Name, values: opt1Values.map(v => ({ name: v })) },
        ...(hasOpt2 && opt2Values.length
          ? [{ name: opt2Name, values: opt2Values.map(v => ({ name: v })) }]
          : []),
      ]
    : [];

  const media = product.images.slice(0, 8).map(src => ({
    mediaContentType: "IMAGE",
    originalSource: src,
  }));

  const d = await shopifyAdmin(
    `mutation ProductCreate($product: ProductCreateInput!, $media: [CreateMediaInput!]) {
      productCreate(product: $product, media: $media) {
        product {
          id
          variants(first: 100) {
            nodes {
              id
              title
              selectedOptions { name value }
            }
          }
        }
        userErrors { field message }
      }
    }`,
    {
      product: {
        title: product.title,
        descriptionHtml: product.body || "",
        vendor: product.vendor || "Sweet Agitator",
        productType: product.type || "",
        tags: product.tags ? product.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
        status: "ACTIVE",
        ...(productOptions.length ? { productOptions } : {}),
        ...(product.seoTitle
          ? { seo: { title: product.seoTitle, description: product.seoDesc || "" } }
          : {}),
      },
      ...(media.length ? { media } : {}),
    }
  );
  const ue = d?.productCreate?.userErrors;
  if (ue?.length) throw new Error(`productCreate: ${JSON.stringify(ue)}`);
  return d?.productCreate?.product;
}

// Step 2+3: Match auto-created variants to CSV rows, then bulk-update prices + inventory
async function updateVariantPrices(productId, createdVariants, csvVariants, locationId) {
  const opt1Name = csvVariants[0]?.opt1 ? "Size" : null;

  // Build a lookup: "opt1|opt2" → price from CSV
  const priceLookup = new Map();
  for (const v of csvVariants) {
    const key = `${v.opt1 || ""}|${v.opt2 || ""}`.toLowerCase();
    priceLookup.set(key, v.price || "0.00");
  }
  // Fallback: first CSV price
  const fallbackPrice = csvVariants[0]?.price || "0.00";

  const variantUpdates = createdVariants.map(v => {
    // Match by option values
    const opt1 = v.selectedOptions?.find(o => o.name !== "Color" && o.name !== opt1Name)?.value
      || v.selectedOptions?.[0]?.value || "";
    const opt2 = v.selectedOptions?.find(o => o.name === "Color" || v.selectedOptions.indexOf(o) === 1)?.value
      || v.selectedOptions?.[1]?.value || "";

    const key = `${opt1}|${opt2}`.toLowerCase();
    const price = priceLookup.get(key) || fallbackPrice;

    return {
      id: v.id,
      price,
      inventoryPolicy: "CONTINUE",
    };
  });

  const d = await shopifyAdmin(
    `mutation ProductVariantsBulkUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkUpdate(productId: $productId, variants: $variants) {
        productVariants { id price }
        userErrors { field message }
      }
    }`,
    { productId, variants: variantUpdates }
  );
  const ue = d?.productVariantsBulkUpdate?.userErrors;
  if (ue?.length) throw new Error(`variantsBulkUpdate: ${JSON.stringify(ue).slice(0, 200)}`);
}

async function publishProduct(productId, publicationId) {
  const d = await shopifyAdmin(
    `mutation($id:ID!,$input:[PublicationInput!]!){publishablePublish(id:$id,input:$input){publishable{...on Product{handle}}userErrors{message}}}`,
    { id: productId, input: [{ publicationId }] }
  );
  const ue = d?.publishablePublish?.userErrors;
  if (ue?.length) process.stdout.write(`[pub:${ue[0].message.slice(0,40)}] `);
}

// ── Main ──────────────────────────────────────────────────────────────────────
const catalog = JSON.parse(readFileSync("./catalog-seed-data.json", "utf8"));
console.log(`\n🛍️  Seeding ${catalog.length} products into dev store\n`);

const { locationId, publicationId } = await resolveIds();

let success = 0, failed = 0;
const failures = [];

for (let i = 0; i < catalog.length; i++) {
  const product = catalog[i];
  process.stdout.write(`[${i + 1}/${catalog.length}] ${product.title.substring(0, 48).padEnd(49)} `);

  try {
    // 1. Create shell — Shopify auto-creates all variant permutations
    const created = await createProductShell(product);
    if (!created) throw new Error("No product returned");

    // 2. Update prices + set inventory on every auto-created variant
    if (product.variants.length > 0) {
      await updateVariantPrices(
        created.id,
        created.variants?.nodes ?? [],
        product.variants,
        locationId
      );
    }

    // 3. Publish
    await publishProduct(created.id, publicationId);

    console.log(`✅`);
    success++;
    if ((i + 1) % 5 === 0) await sleep(500);
  } catch (err) {
    console.log(`❌ ${err.message.slice(0, 100)}`);
    failures.push({ handle: product.handle, error: err.message });
    failed++;
  }
}

console.log(`\n✅ Seeded: ${success}  ❌ Failed: ${failed}`);
if (failures.length) {
  console.log("\nFailures:");
  failures.forEach(f => console.log(`  ${f.handle}: ${f.error.slice(0, 120)}`));
}

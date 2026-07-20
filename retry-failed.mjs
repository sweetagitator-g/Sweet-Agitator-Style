/**
 * Retry the 6 products that failed with 502 during initial seed.
 */
import { readFileSync } from "fs";

const FAILED_HANDLES = [
  "the-clown-donney-t-v-neck",
  "the-trapeze-samuel-alito-protest-heavyweight-tee",
  "clown-act-hooded-long-sleeve-tee",
  "speak-up-without-fear-raglan-crop",
  "wear-a-crown-political-parody-tee",
  "the-innocents-baby-onesie-baby-onesie",
];

const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
const token = process.env.REPL_IDENTITY
  ? `repl ${process.env.REPL_IDENTITY}`
  : process.env.WEB_REPL_RENEWAL
    ? `depl ${process.env.WEB_REPL_RENEWAL}`
    : null;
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
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  if (parsed?.errors?.length) throw new Error(`GQL: ${JSON.stringify(parsed.errors).slice(0,200)}`);
  return parsed.data;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function resolveIds() {
  const [locData, pubData] = await Promise.all([
    shopifyAdmin(`query { locations(first:1) { nodes { id name } } }`),
    shopifyAdmin(`query { publications(first:20) { nodes { id name } } }`),
  ]);
  const loc = locData?.locations?.nodes?.[0];
  const pubs = pubData?.publications?.nodes ?? [];
  const pub = pubs.find(p => /replit|online store/i.test(p.name)) ?? pubs[0];
  return { locationId: loc.id, publicationId: pub.id };
}

const catalog = JSON.parse(readFileSync("./catalog-seed-data.json", "utf8"));
const toRetry = catalog.filter(p => FAILED_HANDLES.includes(p.handle));
const { locationId, publicationId } = await resolveIds();

for (const product of toRetry) {
  process.stdout.write(`Retrying: ${product.title.substring(0,50)} ... `);
  try {
    const opt1Name = product.option1Name || "Size";
    const opt2Name = product.option2Name || "Color";
    const hasOpt2 = product.variants.some(v => v.opt2);
    const opt1Values = [...new Set(product.variants.filter(v=>v.opt1).map(v=>v.opt1))];
    const opt2Values = [...new Set(product.variants.filter(v=>v.opt2).map(v=>v.opt2))];
    const productOptions = opt1Values.length ? [
      { name: opt1Name, values: opt1Values.map(v=>({name:v})) },
      ...(hasOpt2 && opt2Values.length ? [{ name: opt2Name, values: opt2Values.map(v=>({name:v})) }] : []),
    ] : [];
    const media = product.images.slice(0,8).map(src=>({ mediaContentType:"IMAGE", originalSource:src }));

    const d = await shopifyAdmin(
      `mutation ProductCreate($product: ProductCreateInput!, $media: [CreateMediaInput!]) {
        productCreate(product: $product, media: $media) {
          product { id variants(first:100) { nodes { id selectedOptions { name value } } } }
          userErrors { field message }
        }
      }`,
      {
        product: { title: product.title, descriptionHtml: product.body||"", vendor: product.vendor||"Sweet Agitator",
          productType: product.type||"", tags: product.tags?product.tags.split(",").map(t=>t.trim()).filter(Boolean):[],
          status: "ACTIVE", ...(productOptions.length?{productOptions}:{}) },
        ...(media.length?{media}:{})
      }
    );
    const created = d?.productCreate?.product;
    if (!created) throw new Error("No product returned");

    // Update variant prices
    const fallbackPrice = product.variants[0]?.price || "0.00";
    const priceLookup = new Map();
    for (const v of product.variants) priceLookup.set(`${v.opt1||""}|${v.opt2||""}`.toLowerCase(), v.price||"0.00");
    const variantUpdates = (created.variants?.nodes??[]).map(v => {
      const o1 = v.selectedOptions?.[0]?.value||""; const o2 = v.selectedOptions?.[1]?.value||"";
      return { id: v.id, price: priceLookup.get(`${o1}|${o2}`.toLowerCase())||fallbackPrice, inventoryPolicy:"CONTINUE" };
    });
    if (variantUpdates.length) {
      await shopifyAdmin(
        `mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$productId,variants:$variants){productVariants{id}userErrors{message}}}`,
        { productId: created.id, variants: variantUpdates }
      );
    }
    await shopifyAdmin(
      `mutation($id:ID!,$input:[PublicationInput!]!){publishablePublish(id:$id,input:$input){publishable{...on Product{handle}}userErrors{message}}}`,
      { id: created.id, input: [{ publicationId }] }
    );
    console.log("✅");
    await sleep(800);
  } catch(e) {
    console.log(`❌ ${e.message.slice(0,80)}`);
  }
}

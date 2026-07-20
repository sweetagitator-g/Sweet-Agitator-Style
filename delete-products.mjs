/**
 * Deletes all products in the connected dev store.
 * Run: node delete-products.mjs
 */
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
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(`Non-JSON (${resp.status}): ${text.slice(0,200)}`); }
  if (data?.errors?.length) throw new Error(JSON.stringify(data.errors).slice(0,200));
  return data.data;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Fetch all product IDs
let allIds = [];
let cursor = null;
do {
  const d = await shopifyAdmin(
    `query($after: String) { products(first: 50, after: $after) { nodes { id } pageInfo { hasNextPage endCursor } } }`,
    { after: cursor }
  );
  const nodes = d?.products?.nodes ?? [];
  allIds.push(...nodes.map(n => n.id));
  cursor = d?.products?.pageInfo?.hasNextPage ? d?.products?.pageInfo?.endCursor : null;
} while (cursor);

console.log(`Deleting ${allIds.length} products...`);

let deleted = 0;
for (const id of allIds) {
  try {
    await shopifyAdmin(
      `mutation($input: ProductDeleteInput!) { productDelete(input: $input) { deletedProductId userErrors { message } } }`,
      { input: { id } }
    );
    process.stdout.write(".");
    deleted++;
  } catch(e) {
    process.stdout.write("x");
  }
  if (deleted % 20 === 0) await sleep(400);
}
console.log(`\nDone. Deleted ${deleted}/${allIds.length}`);

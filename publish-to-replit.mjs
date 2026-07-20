/**
 * Publishes all collections and products to the "Replit" publication
 * so they're visible via the Storefront API token.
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
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error(`Non-JSON (${resp.status}): ${text.slice(0,200)}`); }
  if (parsed?.errors?.length) throw new Error(`GQL: ${JSON.stringify(parsed.errors).slice(0,200)}`);
  return parsed.data;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Find the Replit publication
const pubData = await shopifyAdmin(`query { publications(first:20) { nodes { id name } } }`);
const replitPub = pubData?.publications?.nodes?.find(p => p.name === "Replit");
if (!replitPub) { console.error("Replit publication not found"); process.exit(1); }
console.log(`Publishing to: ${replitPub.name} (${replitPub.id})\n`);

async function publishAll(resourceType, query) {
  let cursor = null;
  let total = 0, success = 0;
  do {
    const d = await shopifyAdmin(query, { after: cursor });
    const nodes = d?.[resourceType]?.nodes ?? [];
    for (const node of nodes) {
      total++;
      try {
        await shopifyAdmin(
          `mutation($id:ID!,$input:[PublicationInput!]!){publishablePublish(id:$id,input:$input){publishable{__typename}userErrors{message}}}`,
          { id: node.id, input: [{ publicationId: replitPub.id }] }
        );
        process.stdout.write(".");
        success++;
        if (success % 20 === 0) await sleep(400);
      } catch(e) {
        process.stdout.write("x");
      }
    }
    cursor = d?.[resourceType]?.pageInfo?.hasNextPage ? d?.[resourceType]?.pageInfo?.endCursor : null;
  } while (cursor);
  return { total, success };
}

// Publish collections
process.stdout.write("Collections: ");
const cols = await publishAll("collections", `query($after:String){collections(first:50,after:$after){nodes{id}pageInfo{hasNextPage endCursor}}}`);
console.log(`\n  ${cols.success}/${cols.total} published`);

// Publish products
process.stdout.write("Products: ");
const prods = await publishAll("products", `query($after:String){products(first:50,after:$after){nodes{id}pageInfo{hasNextPage endCursor}}}`);
console.log(`\n  ${prods.success}/${prods.total} published`);

console.log("\nDone.");

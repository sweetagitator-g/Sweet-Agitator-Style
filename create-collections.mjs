/**
 * Creates Smart Collections in the dev store with tag-based rules.
 * Run: node create-collections.mjs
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

// Resolve publication ID
const pubData = await shopifyAdmin(`query { publications(first:20) { nodes { id name } } }`);
const pubs = pubData?.publications?.nodes ?? [];
const pub = pubs.find(p => /online store/i.test(p.name)) ?? pubs[0];
console.log(`Publishing to: ${pub?.name} (${pub?.id})\n`);

const collections = [
  {
    title: "The Drop",
    handle: "the-drop",
    descriptionHtml: "<p>Limited. Finite. No restocks. Each piece retires to the Archive permanently. When it's gone, it's gone.</p>",
    tag: "current-drop",
    sortOrder: "CREATED_DESC",
  },
  {
    title: "#NOKINGS",
    handle: "nokings",
    descriptionHtml: "<p>Direct action protest wear. No kings. No exceptions. Wear your refusal.</p>",
    tag: "#NOKINGS",
    sortOrder: "CREATED_DESC",
  },
  {
    title: "Royal Circus",
    handle: "royal-circus",
    descriptionHtml: "<p>The Supreme Court as a traveling circus. Five justices, one clown car. Political satire at its finest.</p>",
    tag: "Supreme Circus",
    sortOrder: "CREATED_DESC",
  },
  {
    title: "Core Collection",
    handle: "core-collection",
    descriptionHtml: "<p>The essentials. The classics. Conviction you can wear every day.</p>",
    tag: "core collection",
    sortOrder: "BEST_SELLING",
  },
];

for (const col of collections) {
  process.stdout.write(`Creating "${col.title}" ... `);
  try {
    const d = await shopifyAdmin(
      `mutation CollectionCreate($input: CollectionInput!) {
        collectionCreate(input: $input) {
          collection { id handle }
          userErrors { field message }
        }
      }`,
      {
        input: {
          title: col.title,
          handle: col.handle,
          descriptionHtml: col.descriptionHtml,
          sortOrder: col.sortOrder,
          ruleSet: {
            appliedDisjunctively: false,
            rules: [{ column: "TAG", relation: "EQUALS", condition: col.tag }],
          },
        },
      }
    );
    const ue = d?.collectionCreate?.userErrors;
    if (ue?.length) throw new Error(JSON.stringify(ue));
    const created = d?.collectionCreate?.collection;

    // Publish to Online Store
    if (pub?.id) {
      await shopifyAdmin(
        `mutation($id:ID!,$input:[PublicationInput!]!){publishablePublish(id:$id,input:$input){publishable{...on Collection{handle}}userErrors{message}}}`,
        { id: created.id, input: [{ publicationId: pub.id }] }
      );
    }
    console.log(`✅  /${created.handle}`);
  } catch (e) {
    console.log(`❌ ${e.message.slice(0, 100)}`);
  }
}
console.log("\nDone.");

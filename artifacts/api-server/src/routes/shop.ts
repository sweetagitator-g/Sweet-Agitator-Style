import { Router } from "express";
import { shopifyStorefrontRequest } from "../lib/shopifyStorefrontClient.js";
import { mapProduct, mapCollection } from "../lib/shopifyMap.js";
import type { ShopifyProductNode, ShopifyCollectionNode } from "../lib/shopifyMap.js";
import {
  ListCollectionsResponse,
  GetCollectionResponse,
  ListProductsResponse,
  GetProductResponse,
  CreateCartBody,
  CreateCartResponse,
} from "@workspace/api-zod";

const router = Router();

// ── GET /shop/collections ─────────────────────────────────────────────────────
router.get("/collections", async (_req, res) => {
  try {
    const data = await shopifyStorefrontRequest<{
      collections: { nodes: ShopifyCollectionNode[] };
    }>(`#graphql
      query Collections {
        collections(first: 20) {
          nodes {
            handle title description
            image { url altText }
          }
        }
      }
    `);

    const result = ListCollectionsResponse.parse(
      data.collections.nodes.map(mapCollection)
    );
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: msg });
  }
});

// ── GET /shop/collections/:handle ────────────────────────────────────────────
router.get("/collections/:handle", async (req, res) => {
  try {
    const { handle } = req.params;
    const data = await shopifyStorefrontRequest<{
      collection: (ShopifyCollectionNode & {
        products: { nodes: ShopifyProductNode[] };
      }) | null;
    }>(`#graphql
      query Collection($handle: String!) {
        collection(handle: $handle) {
          handle title description
          image { url altText }
          products(first: 50) {
            nodes {
              id handle title descriptionHtml tags
              images(first: 5) { nodes { url altText } }
              priceRange {
                minVariantPrice { amount currencyCode }
                maxVariantPrice { amount currencyCode }
              }
              variants(first: 50) {
                nodes {
                  id title price { amount currencyCode }
                  availableForSale
                  selectedOptions { name value }
                }
              }
            }
          }
        }
      }
    `, { handle });

    if (!data.collection) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }

    const result = GetCollectionResponse.parse({
      ...mapCollection(data.collection),
      products: data.collection.products.nodes.map(mapProduct),
    });
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: msg });
  }
});

// ── GET /shop/products ────────────────────────────────────────────────────────
router.get("/products", async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 24, 50);
    const data = await shopifyStorefrontRequest<{
      products: { nodes: ShopifyProductNode[] };
    }>(`#graphql
      query Products($first: Int!) {
        products(first: $first) {
          nodes {
            id handle title descriptionHtml tags
            images(first: 3) { nodes { url altText } }
            priceRange {
              minVariantPrice { amount currencyCode }
              maxVariantPrice { amount currencyCode }
            }
            variants(first: 50) {
              nodes {
                id title price { amount currencyCode }
                availableForSale
                selectedOptions { name value }
              }
            }
          }
        }
      }
    `, { first: limit });

    const result = ListProductsResponse.parse(
      data.products.nodes.map(mapProduct)
    );
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: msg });
  }
});

// ── GET /shop/products/:handle ────────────────────────────────────────────────
router.get("/products/:handle", async (req, res) => {
  try {
    const { handle } = req.params;
    const data = await shopifyStorefrontRequest<{
      product: ShopifyProductNode | null;
    }>(`#graphql
      query Product($handle: String!) {
        product(handle: $handle) {
          id handle title descriptionHtml tags
          images(first: 10) { nodes { url altText } }
          priceRange {
            minVariantPrice { amount currencyCode }
            maxVariantPrice { amount currencyCode }
          }
          variants(first: 100) {
            nodes {
              id title price { amount currencyCode }
              availableForSale
              selectedOptions { name value }
            }
          }
        }
      }
    `, { handle });

    if (!data.product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    const result = GetProductResponse.parse(mapProduct(data.product));
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: msg });
  }
});

// ── POST /shop/cart ───────────────────────────────────────────────────────────
router.post("/cart", async (req, res) => {
  try {
    const { variantId, quantity } = CreateCartBody.parse(req.body);

    const data = await shopifyStorefrontRequest<{
      cartCreate: {
        cart: { id: string; checkoutUrl: string } | null;
        userErrors: Array<{ message: string }>;
      };
    }>(`#graphql
      mutation CartCreate($variantId: ID!, $quantity: Int!) {
        cartCreate(input: { lines: [{ merchandiseId: $variantId, quantity: $quantity }] }) {
          cart { id checkoutUrl }
          userErrors { field message }
        }
      }
    `, { variantId, quantity });

    const err = data.cartCreate.userErrors[0];
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }

    if (!data.cartCreate.cart?.checkoutUrl) {
      res.status(500).json({ error: "Shopify did not return a checkout URL" });
      return;
    }

    // Dev store preview: append channel=online_store so checkout isn't blocked by password
    const checkoutUrl = new URL(data.cartCreate.cart.checkoutUrl);
    if (process.env.NODE_ENV !== "production") {
      checkoutUrl.searchParams.set("channel", "online_store");
    }

    const result = CreateCartResponse.parse({ checkoutUrl: checkoutUrl.toString() });
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(400).json({ error: msg });
  }
});

export default router;

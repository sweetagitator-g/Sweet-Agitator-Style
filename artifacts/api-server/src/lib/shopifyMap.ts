// Maps raw Shopify Storefront GraphQL nodes onto our OpenAPI-shaped
// response types (Product, Collection, Money, etc.) so route handlers stay
// thin and every field going out has already been validated by the Zod
// response schema at the call site.

type ShopifyMoney = { amount: string; currencyCode: string };
type ShopifyImage = { url: string; altText: string | null } | null;

export type ShopifyProductNode = {
  id: string;
  handle: string;
  title: string;
  descriptionHtml: string;
  tags: string[];
  images: { nodes: ShopifyImage[] };
  priceRange: {
    minVariantPrice: ShopifyMoney;
    maxVariantPrice: ShopifyMoney;
  };
  variants: {
    nodes: Array<{
      id: string;
      title: string;
      price: ShopifyMoney;
      availableForSale: boolean;
      selectedOptions: Array<{ name: string; value: string }>;
    }>;
  };
};

export function mapProduct(node: ShopifyProductNode) {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    descriptionHtml: node.descriptionHtml ?? "",
    images: (node.images?.nodes ?? [])
      .filter((img): img is NonNullable<ShopifyImage> => img !== null)
      .map((img) => ({ url: img.url, altText: img.altText })),
    minPrice: node.priceRange.minVariantPrice,
    maxPrice: node.priceRange.maxVariantPrice,
    variants: (node.variants?.nodes ?? []).map((v) => ({
      id: v.id,
      title: v.title,
      price: v.price,
      availableForSale: v.availableForSale,
      selectedOptions: v.selectedOptions ?? [],
    })),
    tags: node.tags ?? [],
  };
}

export type ShopifyCollectionNode = {
  handle: string;
  title: string;
  description: string;
  image: ShopifyImage;
};

export function mapCollection(node: ShopifyCollectionNode) {
  return {
    handle: node.handle,
    title: node.title,
    description: node.description ?? "",
    image: node.image ? { url: node.image.url, altText: node.image.altText } : null,
  };
}

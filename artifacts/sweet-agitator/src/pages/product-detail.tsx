import { useGetProduct, useListProducts, getGetProductQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useState } from "react";
import { Truck, RefreshCw, Zap, Plus, Minus } from "lucide-react";
import { useCart } from "@/components/cart-context";

export default function ProductDetail() {
  const params = useParams();
  const handle = params.handle || "";
  const { addItem } = useCart();

  const { data: product, isLoading, error } = useGetProduct(handle, {
    query: { enabled: !!handle, queryKey: getGetProductQueryKey(handle) },
  });
  const { data: allProducts } = useListProducts({ limit: 8 });

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [storyOpen, setStoryOpen] = useState(false);

  if (product && !selectedVariantId && product.variants.length > 0) {
    setSelectedVariantId(product.variants[0].id);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col lg:flex-row w-full min-h-screen animate-pulse">
        <div className="w-full lg:w-[55%] h-[70vh] lg:h-screen bg-[#111]" />
        <div className="w-full lg:w-[45%] p-12 space-y-6">
          <div className="h-4 bg-white/10 w-1/3" />
          <div className="h-20 bg-white/10 w-3/4" />
          <div className="h-px bg-[#E00000]" />
          <div className="h-12 bg-white/10 w-1/4" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
        <h1
          className="text-4xl mb-4 uppercase"
          style={{ fontFamily: "'Fjalla One', sans-serif", color: "#E00000" }}
        >
          Product Not Found
        </h1>
        <p className="font-['Space_Mono'] text-white/40 uppercase text-xs mb-8 tracking-widest">
          This item has been removed or does not exist.
        </p>
        <Link
          href="/collections"
          className="font-['Space_Mono'] text-xs uppercase tracking-widest text-white/60 hover:text-white transition-colors border border-white/20 px-6 py-3 hover:border-white"
        >
          ← Back to Collections
        </Link>
      </div>
    );
  }

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const isAvailable = selectedVariant?.availableForSale;

  // Collect images — product images array
  const images = product.images ?? [];

  // Related products: other products, up to 3
  const related = (allProducts ?? [])
    .filter((p) => p.handle !== product.handle)
    .slice(0, 3);

  // Get a collection label from tags
  const getTag = (tags: string[]): string => {
    if (tags.includes("current-drop")) return "THE DROP";
    if (tags.includes("#NOKINGS")) return "#NOKINGS";
    if (tags.includes("Supreme Circus")) return "ROYAL CIRCUS";
    if (tags.includes("core collection")) return "CORE";
    return "SA";
  };

  const handleAddToCart = () => {
    if (!selectedVariant || !isAvailable) return;
    addItem({
      variantId: selectedVariant.id,
      quantity: 1,
      title: selectedVariant.title,
      productTitle: product.title,
      price: selectedVariant.price,
      image: images[0]?.url,
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#E00000] selection:text-white">

      {/* ── SPLIT SCREEN ── */}
      <div className="flex flex-col lg:flex-row w-full">

        {/* LEFT: Image gallery */}
        <div className="w-full lg:w-[55%] flex flex-col bg-[#0A0A0A]">
          {/* Main image */}
          <div className="relative w-full h-[70vh] lg:h-[85vh] bg-[#111]">
            {images[activeImageIndex] ? (
              <img
                src={images[activeImageIndex].url}
                alt={images[activeImageIndex].altText || product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-['Space_Mono'] text-white/20 text-xs uppercase tracking-widest">
                No Image
              </div>
            )}

            {/* Collection badge */}
            <div className="absolute top-6 left-6 bg-[#E00000] text-white font-['Space_Mono'] text-xs px-4 py-1.5 uppercase tracking-wider">
              {getTag(product.tags ?? [])}
            </div>

            {/* Made to order badge */}
            <div className="absolute top-6 right-6 bg-white text-black font-['Space_Mono'] text-xs px-3 py-1.5 uppercase tracking-wider font-bold">
              Made to Order
            </div>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#0A0A0A]">
              {images.slice(0, 4).map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative aspect-[3/4] bg-[#111] overflow-hidden border transition-all ${
                    activeImageIndex === idx
                      ? "border-[#E00000]"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Product details — sticky */}
        <div className="w-full lg:w-[45%] lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-6 lg:p-12 xl:p-16 flex flex-col bg-[#0A0A0A] lg:border-l lg:border-[#1a1a1a]">

          {/* Collection label */}
          <div className="text-[#E00000] font-['Space_Mono'] text-sm mb-4 tracking-widest uppercase font-bold">
            {getTag(product.tags ?? [])} — Season 1
          </div>

          {/* Title */}
          <h1
            className="uppercase leading-none mb-4 text-white"
            style={{
              fontFamily: "'Fjalla One', sans-serif",
              fontSize: "clamp(3rem, 6vw, 5.5rem)",
            }}
          >
            {product.title}
          </h1>

          {/* Subtitle / first variant hint */}
          {product.variants[0]?.title && product.variants[0].title !== "Default Title" && (
            <h2 className="font-['Space_Mono'] text-base text-white/40 mb-8 uppercase tracking-wide">
              {product.variants[0].title}
            </h2>
          )}

          {/* Red rule */}
          <div className="w-full h-px bg-[#E00000] mb-8" />

          {/* Price */}
          <div className="flex flex-wrap items-end gap-4 mb-8">
            <div
              className="text-white leading-none"
              style={{
                fontFamily: "'Fjalla One', sans-serif",
                fontSize: "clamp(2rem, 4vw, 3.5rem)",
              }}
            >
              ${parseFloat(selectedVariant?.price?.amount || product.minPrice.amount).toFixed(2)}
            </div>
            <div className="bg-[#E00000] text-white font-['Space_Mono'] text-xs px-2 py-1 uppercase font-bold tracking-wider mb-1">
              Made to order
            </div>
          </div>

          {/* Description */}
          {product.descriptionHtml ? (
            <div
              className="font-['Space_Mono'] text-sm leading-relaxed text-white/60 mb-10 [&_p]:mb-2"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
            />
          ) : null}

          {/* Size / Variant Selector */}
          {product.variants.length > 1 && (
            <div className="mb-10">
              <div className="flex justify-between items-center mb-4">
                <span className="font-['Space_Mono'] text-sm text-white/40 uppercase tracking-widest">
                  Select Size
                </span>
                <span className="font-['Space_Mono'] text-[10px] text-[#E00000] uppercase tracking-widest">
                  All Sales Final
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariantId === variant.id;
                  const available = variant.availableForSale;
                  return (
                    <button
                      key={variant.id}
                      onClick={() => available && setSelectedVariantId(variant.id)}
                      disabled={!available}
                      className={`h-12 px-4 flex-1 min-w-[3rem] flex items-center justify-center font-['Space_Mono'] text-sm transition-all border font-bold uppercase ${
                        isSelected
                          ? "bg-[#E00000] border-[#E00000] text-white"
                          : available
                          ? "bg-black border-[#E00000] text-white hover:bg-[#1A0000]"
                          : "bg-black border-white/10 text-white/20 cursor-not-allowed"
                      }`}
                    >
                      {variant.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            disabled={!isAvailable}
            className={`w-full font-['Space_Mono'] font-bold text-sm uppercase tracking-widest py-5 mb-10 transition-all ${
              isAvailable
                ? "bg-[#E00000] text-white hover:bg-[#ff1a1a] border border-[#E00000] shadow-[0_0_15px_rgba(224,0,0,0.3)] hover:shadow-[0_0_25px_rgba(224,0,0,0.5)]"
                : "bg-white/10 border border-white/10 text-white/30 cursor-not-allowed"
            }`}
            data-testid="button-add-to-cart"
          >
            {isAvailable ? "Add to Cart" : "Sold Out"}
          </button>

          {/* Divider */}
          <div className="w-full h-px bg-white/10 mb-8" />

          {/* Shipping / Policy icons */}
          <div className="flex flex-col gap-5 mb-8">
            <div className="flex items-start gap-4 group">
              <Truck className="w-5 h-5 text-[#E00000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
              <span className="font-['Space_Mono'] text-sm text-white/50 group-hover:text-white/80 transition-colors">
                Ships in 5–8 days. Free on orders over $60.
              </span>
            </div>
            <div className="flex items-start gap-4 group">
              <RefreshCw className="w-5 h-5 text-[#E00000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
              <span className="font-['Space_Mono'] text-sm text-white/50 group-hover:text-white/80 transition-colors">
                Made to order. No restocks once the drop closes.
              </span>
            </div>
            <div className="flex items-start gap-4 group">
              <Zap className="w-5 h-5 text-[#E00000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
              <span className="font-['Space_Mono'] text-sm text-white/50 group-hover:text-white/80 transition-colors">
                Printed with purpose. Fair-wage production.
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-white/10 mb-8" />

          {/* Collapsible story */}
          <div className="mb-4">
            <button
              onClick={() => setStoryOpen(!storyOpen)}
              aria-expanded={storyOpen}
              aria-controls="story-content"
              className="w-full flex items-center justify-between font-['Space_Mono'] text-sm uppercase tracking-widest hover:text-[#E00000] transition-colors py-2 font-bold text-white"
            >
              <span>The Story Behind This Piece</span>
              {storyOpen ? (
                <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>

            <div
              id="story-content"
              className={`grid transition-all duration-300 ease-in-out ${
                storyOpen ? "grid-rows-[1fr] opacity-100 mt-6" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div
                  className="font-['Space_Mono'] text-sm text-white/40 leading-relaxed border-l-2 border-[#E00000] pl-5 [&_p]:mb-3"
                  dangerouslySetInnerHTML={{
                    __html:
                      product.descriptionHtml ||
                      "<p>Sweet Agitator designs each piece around a specific political moment, person, or institution that demands accountability. Wearing this is a refusal to look away.</p>",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RELATED PRODUCTS ── */}
      {related.length > 0 && (
        <div className="w-full bg-[#0A0A0A] py-24 px-6 lg:px-12 border-t border-white/5">
          <h3
            className="text-4xl lg:text-5xl text-white mb-16 text-center uppercase tracking-wide"
            style={{ fontFamily: "'Fjalla One', sans-serif" }}
          >
            You Might Also Wear
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-[1400px] mx-auto">
            {related.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.handle}`}
                className="group block"
              >
                <div className="relative aspect-[3/4] bg-[#111] mb-6 overflow-hidden border border-transparent group-hover:border-[#E00000] transition-all duration-300">
                  {p.images?.[0] ? (
                    <img
                      src={p.images[0].url}
                      alt={p.title}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-['Space_Mono'] text-white/20 text-xs">
                      SA
                    </div>
                  )}
                  <div className="absolute top-4 left-4 bg-black px-3 py-1.5 font-['Space_Mono'] text-xs text-white uppercase border border-white/10 group-hover:border-[#E00000] transition-colors font-bold">
                    {getTag(p.tags ?? [])}
                  </div>
                </div>
                <h4
                  className="text-2xl lg:text-3xl font-bold text-white uppercase group-hover:text-[#E00000] transition-colors"
                  style={{ fontFamily: "'Big Shoulders Display', sans-serif" }}
                >
                  {p.title}
                </h4>
                <p className="font-['Space_Mono'] text-white/40 text-sm mt-2">
                  ${parseFloat(p.minPrice.amount).toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

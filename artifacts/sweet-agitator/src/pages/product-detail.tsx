import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { useState } from "react";
import { useCart } from "@/components/cart-context";

export default function ProductDetail() {
  const params = useParams();
  const handle = params.handle || "";
  const { addItem } = useCart();
  
  const { data: product, isLoading, error } = useGetProduct(handle, { 
    query: { 
      enabled: !!handle, 
      queryKey: getGetProductQueryKey(handle) 
    } 
  });

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  // Initialize selected variant when product loads
  if (product && !selectedVariantId && product.variants.length > 0) {
    setSelectedVariantId(product.variants[0].id);
  }

  if (isLoading) {
    return (
      <div className="w-full flex-1 max-w-[1600px] mx-auto px-4 md:px-8 py-12 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
        <div className="aspect-[3/4] bg-white/5 border border-white/10 w-full"></div>
        <div className="space-y-6 pt-12">
          <div className="h-16 bg-white/5 w-3/4"></div>
          <div className="h-8 bg-white/5 w-1/4"></div>
          <div className="h-32 bg-white/5 w-full mt-12"></div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
        <h1 className="text-4xl font-black mb-4 uppercase text-primary">PRODUCT NOT FOUND</h1>
        <p className="font-mono text-muted-foreground uppercase mb-8">This item has been removed or does not exist.</p>
      </div>
    );
  }

  const selectedVariant = product.variants.find(v => v.id === selectedVariantId) || product.variants[0];
  const isAvailable = selectedVariant?.availableForSale;

  const handleAddToCart = () => {
    if (!selectedVariant || !isAvailable) return;
    
    addItem({
      variantId: selectedVariant.id,
      quantity,
      title: selectedVariant.title,
      productTitle: product.title,
      price: selectedVariant.price,
      image: product.images[0]?.url
    });
  };

  return (
    <div className="w-full flex-1 max-w-[1600px] mx-auto px-4 md:px-8 py-12 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
        
        {/* Images */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="aspect-[3/4] sm:aspect-square lg:aspect-[3/4] bg-card border border-white/10 w-full relative overflow-hidden group">
            {product.images?.[0] ? (
              <img 
                src={product.images[0].url} 
                alt={product.images[0].altText || product.title} 
                className="w-full h-full object-cover object-center grayscale group-hover:grayscale-0 transition-all duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-muted-foreground uppercase">NO IMAGE</div>
            )}
            {/* Decal */}
            <div className="absolute bottom-4 right-4 pointer-events-none mix-blend-overlay opacity-50">
              <span className="font-mono text-9xl font-black tracking-tighter text-background">SA</span>
            </div>
          </div>
          
          {/* Thumbnails if > 1 image */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
              {product.images.slice(1).map((img, i) => (
                <div key={i} className="aspect-square bg-card border border-white/10 relative overflow-hidden">
                  <img src={img.url} alt="" className="w-full h-full object-cover object-center grayscale hover:grayscale-0 transition-all" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-5 flex flex-col sticky top-24 self-start">
          <div className="mb-8 border-b border-white/10 pb-8">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-4 leading-[0.9] text-shadow-red">{product.title}</h1>
            <p className="font-mono text-xl md:text-2xl text-primary font-bold tracking-wider">
              ${parseFloat(selectedVariant?.price.amount || product.minPrice.amount).toFixed(2)} USD
            </p>
          </div>

          <div 
            className="prose prose-invert prose-p:font-mono prose-p:text-sm prose-p:uppercase prose-p:leading-relaxed prose-headings:font-bold prose-headings:uppercase prose-headings:tracking-tighter mb-10 max-w-none text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
          />

          <div className="space-y-8 mt-auto">
            {/* Options */}
            {product.variants.length > 1 && (
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="font-mono text-sm font-bold uppercase tracking-widest">Select Variant</label>
                  <span className="font-mono text-[10px] text-primary">ALL SALES FINAL</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariantId === variant.id;
                    const available = variant.availableForSale;
                    return (
                      <button
                        key={variant.id}
                        onClick={() => available && setSelectedVariantId(variant.id)}
                        disabled={!available}
                        className={`
                          px-6 py-3 border font-mono text-sm font-bold uppercase transition-all
                          ${isSelected ? 'bg-primary border-primary text-white shadow-[4px_4px_0_0_white]' : 'border-white/20 bg-transparent text-white hover:border-white'}
                          ${!available ? 'opacity-30 cursor-not-allowed hover:border-white/20' : ''}
                        `}
                      >
                        {variant.title} {available ? '' : '(SOLD OUT)'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-4">
              <label className="font-mono text-sm font-bold uppercase tracking-widest">Quantity</label>
              <div className="flex items-center w-fit border border-white/20">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-white/10 hover:text-primary transition-colors font-mono font-bold"
                >
                  -
                </button>
                <div className="px-6 py-3 font-mono font-bold border-x border-white/20 text-center min-w-[3rem]">
                  {quantity}
                </div>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-3 hover:bg-white/10 hover:text-primary transition-colors font-mono font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className={`
                w-full py-6 text-2xl font-black tracking-wider uppercase transition-all
                ${isAvailable ? 'btn-glitch-primary' : 'bg-muted border border-white/10 text-muted-foreground cursor-not-allowed'}
              `}
              data-testid="button-add-to-cart"
            >
              {isAvailable ? "ACQUIRE CONVICTION" : "OUT OF STOCK"}
            </button>
            
            <div className="text-center">
              <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
                FREE SHIPPING ON DOMESTIC ORDERS OVER $60. 
                ITEMS SHIP WITHIN 5-8 BUSINESS DAYS.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

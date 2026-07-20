import { useGetCollection } from "@workspace/api-client-react";
import { Link, useParams } from "wouter";
import { getGetCollectionQueryKey } from "@workspace/api-client-react";

export default function CollectionDetail() {
  const params = useParams();
  const handle = params.handle || "";
  
  const { data: collection, isLoading, error } = useGetCollection(handle, { 
    query: { 
      enabled: !!handle, 
      queryKey: getGetCollectionQueryKey(handle) 
    } 
  });

  if (isLoading) {
    return (
      <div className="w-full flex-1 animate-pulse">
        <div className="h-64 bg-white/5 w-full"></div>
        <div className="max-w-[1600px] mx-auto px-4 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-white/5"></div>)}
        </div>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
        <h1 className="text-4xl font-black mb-4 uppercase text-primary">COLLECTION NOT FOUND</h1>
        <p className="font-mono text-muted-foreground uppercase mb-8">This issue may have been retired to the archive.</p>
        <Link href="/collections" className="btn-glitch px-8 py-3 uppercase">Back to Collections</Link>
      </div>
    );
  }

  const isTheDrop = collection.handle === 'the-drop';

  return (
    <div className="w-full flex-1">
      {/* Collection Header */}
      <div className="relative border-b border-white/10 bg-background overflow-hidden">
        {collection.image && (
          <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-luminosity grayscale">
            <img 
              src={collection.image.url} 
              alt="" 
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}
        
        <div className="relative z-10 max-w-[1600px] mx-auto px-4 md:px-8 py-20 md:py-32">
          {isTheDrop && (
            <div className="inline-block mb-6 px-4 py-1 border border-primary text-primary font-mono text-xs font-bold uppercase tracking-widest animate-pulse">
              WARNING: FINITE INVENTORY
            </div>
          )}
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter uppercase mb-6 text-shadow-red leading-[0.85]">
            {collection.title}
          </h1>
          {collection.description && (
            <div className="max-w-2xl font-mono text-muted-foreground text-sm md:text-base uppercase leading-relaxed border-l-2 border-primary pl-6">
              {collection.description}
            </div>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-16 md:py-24">
        <div className="flex items-center justify-between mb-12 border-b border-white/10 pb-4">
          <span className="font-mono text-sm font-bold uppercase tracking-widest">
            {collection.products?.length || 0} ITEMS IN ISSUE
          </span>
          <div className="flex gap-2 text-primary">
            <div className="w-2 h-2 bg-primary"></div>
            <div className="w-2 h-2 bg-primary"></div>
            <div className="w-2 h-2 bg-primary"></div>
          </div>
        </div>

        {collection.products && collection.products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
            {collection.products.map((product) => (
              <Link 
                key={product.id} 
                href={`/products/${product.handle}`}
                className="group flex flex-col"
              >
                <div className="aspect-[3/4] w-full bg-card border border-white/10 mb-6 overflow-hidden relative">
                  {product.images?.[0] ? (
                    <img 
                      src={product.images[0].url} 
                      alt={product.images[0].altText || product.title} 
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 grayscale group-hover:grayscale-0"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono text-white/20 text-xs">NO IMAGE</div>
                  )}
                  {isTheDrop && (
                    <div className="absolute top-4 right-4 bg-background border border-primary text-primary font-mono text-[10px] font-bold px-2 py-1 tracking-widest uppercase shadow-[2px_2px_0_hsl(var(--primary))]">
                      THE DROP
                    </div>
                  )}
                  {/* Quick add overlay text on hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                    <span className="font-mono font-bold text-white border border-white px-6 py-2 uppercase tracking-widest">VIEW DETAILS</span>
                  </div>
                </div>
                <div className="flex flex-col flex-1">
                  <h3 className="font-bold text-2xl uppercase leading-none mb-2">{product.title}</h3>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                    <span className="font-mono text-sm text-muted-foreground uppercase">
                      ${parseFloat(product.minPrice.amount).toFixed(2)} USD
                    </span>
                    <span className="font-mono text-xs text-primary font-bold tracking-widest uppercase">
                      {product.variants.length} OPTIONS
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 border border-dashed border-white/20">
            <p className="font-mono text-muted-foreground uppercase tracking-widest">No items found in this collection.</p>
          </div>
        )}
      </div>
    </div>
  );
}

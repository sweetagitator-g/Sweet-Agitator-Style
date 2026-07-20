import { useListCollections } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function Collections() {
  const { data: collections, isLoading } = useListCollections();

  return (
    <div className="w-full flex-1">
      <div className="border-b border-white/10 py-16 px-4 md:px-8 bg-card">
        <div className="max-w-[1600px] mx-auto">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-4 text-shadow-red">COLLECTIONS</h1>
          <p className="font-mono text-muted-foreground uppercase tracking-widest text-sm md:text-base max-w-2xl">
            Archival and current issues. Select a category below.
          </p>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-16">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-[16/9] w-full bg-white/5 animate-pulse border border-white/10"></div>
            ))}
          </div>
        ) : collections && collections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {collections.map(collection => (
              <Link 
                key={collection.handle} 
                href={`/collections/${collection.handle}`}
                className="group relative aspect-[16/9] md:aspect-[4/3] w-full border border-white/10 overflow-hidden block bg-card"
              >
                {collection.image ? (
                  <img 
                    src={collection.image.url} 
                    alt={collection.image.altText || collection.title} 
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700 mix-blend-luminosity grayscale"
                  />
                ) : (
                  <div className="absolute inset-0 bg-background flex items-center justify-center">
                    <span className="font-mono text-white/10 text-9xl font-black tracking-tighter">SA</span>
                  </div>
                )}
                
                {/* Red Glitch Overlay Effect on Hover */}
                <div className="absolute inset-0 bg-primary mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end">
                  {collection.handle === 'the-drop' && (
                    <div className="bg-primary text-white font-mono text-xs font-bold px-3 py-1 w-fit mb-4 uppercase tracking-widest">
                      FINITE SUPPLY
                    </div>
                  )}
                  <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-white mb-2 group-hover:text-shadow-red transition-all">
                    {collection.title}
                  </h2>
                  {collection.description && (
                    <p className="font-mono text-sm md:text-base text-white/80 line-clamp-2 max-w-lg uppercase">
                      {collection.description}
                    </p>
                  )}
                  <div className="mt-8 font-mono font-bold text-primary group-hover:text-white flex items-center gap-4 transition-colors uppercase tracking-widest text-sm">
                    VIEW ISSUE <span className="text-xl">→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-32 text-center border border-dashed border-white/20">
            <p className="font-mono text-muted-foreground uppercase tracking-widest">No collections active at this time.</p>
          </div>
        )}
      </div>
    </div>
  );
}

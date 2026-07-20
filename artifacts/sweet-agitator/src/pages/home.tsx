import { useListCollections, useListProducts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Marquee } from "@/components/marquee";

export default function Home() {
  const { data: collections, isLoading: loadingCollections } = useListCollections();
  const { data: products, isLoading: loadingProducts } = useListProducts({ limit: 4 });

  return (
    <>
      {/* HERO */}
      <section className="relative w-full min-h-[85vh] flex flex-col items-center justify-center border-b border-white/10 overflow-hidden bg-background">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0A0A0A_100%)] z-10" />
          <div className="w-full h-full opacity-30 flex items-center justify-center">
            <span className="text-[30vw] font-black text-white/5 whitespace-nowrap select-none mix-blend-overlay">NO KINGS</span>
          </div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto flex flex-col items-center">
          <div className="inline-block mb-6 px-4 py-1 border border-primary text-primary font-mono text-xs font-bold bg-primary/10 uppercase tracking-widest">
            The Circus Is In Session
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black mb-8 leading-[0.85] tracking-tighter text-shadow-red uppercase">
            Wear Your <br className="hidden md:block" />
            Conviction
          </h1>
          <p className="font-mono text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Activist streetwear made for people who refuse to look away. 
            Raw political energy channeled through precision design.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
            <Link href="/collections/the-drop" className="btn-glitch-primary text-xl px-12 py-5 uppercase font-bold text-center w-full sm:w-auto">
              Shop The Drop
            </Link>
            <Link href="/collections" className="btn-glitch text-xl px-12 py-5 uppercase font-bold text-center w-full sm:w-auto">
              All Collections
            </Link>
          </div>
        </div>
      </section>

      <Marquee />

      {/* FEATURED DROPS / PRODUCTS */}
      <section className="py-24 px-4 md:px-8 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
          <div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tight mb-2">LATEST ISSUE</h2>
            <p className="font-mono text-muted-foreground uppercase tracking-widest">Current inventory. No restocks.</p>
          </div>
          <Link href="/collections" className="font-mono text-primary hover:text-white transition-colors underline uppercase tracking-widest">
            View All Rations
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse flex flex-col">
                <div className="aspect-[3/4] bg-white/5 w-full mb-4"></div>
                <div className="h-6 bg-white/5 w-3/4 mb-2"></div>
                <div className="h-4 bg-white/5 w-1/4"></div>
              </div>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <Link 
                key={product.id} 
                href={`/products/${product.handle}`}
                className="group flex flex-col"
              >
                <div className="aspect-[3/4] w-full bg-card border border-white/10 mb-4 overflow-hidden relative">
                  {product.images?.[0] ? (
                    <img 
                      src={product.images[0].url} 
                      alt={product.images[0].altText || product.title} 
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono text-white/20 text-xs">NO IMAGE</div>
                  )}
                  {product.tags?.includes('limited') && (
                    <div className="absolute top-0 right-0 bg-primary text-white font-mono text-[10px] font-bold px-3 py-1 tracking-widest uppercase">
                      LIMITED
                    </div>
                  )}
                </div>
                <div className="flex flex-col flex-1">
                  <h3 className="font-bold text-2xl uppercase leading-none mb-2 group-hover:text-primary transition-colors">{product.title}</h3>
                  <p className="font-mono text-sm text-muted-foreground mt-auto">
                    ${parseFloat(product.minPrice.amount).toFixed(2)} USD
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 font-mono text-muted-foreground border border-dashed border-white/20 uppercase tracking-widest">
            No inventory found. Check back later.
          </div>
        )}
      </section>

      {/* MANIFESTO TEASER */}
      <section className="border-y border-white/10 bg-white text-background py-24 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 md:px-8 text-center relative z-10">
          <div className="font-mono text-primary font-bold text-sm tracking-widest uppercase mb-8">The Manifesto</div>
          <h2 className="text-5xl md:text-7xl font-black mb-10 tracking-tighter leading-[0.9] uppercase">
            Disrupt<br/>The Quiet.
          </h2>
          <p className="text-xl md:text-2xl font-mono leading-relaxed max-w-3xl mx-auto mb-12">
            WE BELIEVE THAT IF YOU AREN'T ANGRY, YOU AREN'T PAYING ATTENTION. 
            SWEET AGITATOR IS POLITICAL SATIRE PRINTED ON HEAVY CANVAS.
          </p>
          <Link href="/about" className="inline-block border-2 border-background text-background hover:bg-background hover:text-white transition-colors px-10 py-4 font-bold text-xl uppercase tracking-wider">
            Read The Full Text
          </Link>
        </div>
      </section>

      {/* SUBSCRIBE CTA */}
      <section className="py-32 px-4 max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6 text-shadow-red uppercase">JOIN THE DROP LIST</h2>
        <p className="font-mono text-muted-foreground mb-10 uppercase tracking-widest">
          Time-sensitive reactive drops tied to current events. They sell out. They don't restock.
        </p>
        <form className="flex flex-col sm:flex-row max-w-xl mx-auto" onSubmit={(e) => { e.preventDefault(); window.location.href = '/subscribe'; }}>
          <input 
            type="email" 
            placeholder="YOUR@EMAIL.COM" 
            className="flex-1 bg-transparent border border-white/20 px-6 py-4 font-mono text-white placeholder:text-white/30 focus:outline-none focus:border-primary uppercase rounded-none"
            required
          />
          <button type="submit" className="btn-glitch-primary px-8 py-4 font-bold text-lg uppercase tracking-wider whitespace-nowrap sm:mt-0 mt-4">
            Alert Me
          </button>
        </form>
      </section>
    </>
  );
}

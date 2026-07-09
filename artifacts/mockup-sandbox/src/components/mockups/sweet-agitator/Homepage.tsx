import React, { useEffect, useRef } from "react";

const RevealOnScroll = ({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = setTimeout(() => {
              entry.target.classList.add("opacity-100", "translate-y-0");
              entry.target.classList.remove("opacity-0", "translate-y-12");
            }, delay);
            timeouts.push(id);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
      timeouts.forEach(clearTimeout);
    };
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-0 translate-y-12 ${className}`}
    >
      {children}
    </div>
  );
};

export default function Homepage() {
  return (
    <div className="bg-[#0A0A0A] text-white min-h-screen font-sans selection:bg-[#E00000] selection:text-white overflow-x-hidden">
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-6 mix-blend-difference">
        <div className="w-12 h-12">
          <img src="/__mockup/images/sa-logo.png" alt="Sweet Agitator" className="w-full h-full object-contain filter invert" />
        </div>
        <div className="flex gap-8 font-['Space_Mono'] text-xs uppercase tracking-widest">
          <a href="#" className="hover:text-[#E00000] transition-colors">Manifesto</a>
          <a href="#" className="hover:text-[#E00000] transition-colors">Collection</a>
          <a href="#" className="hover:text-[#E00000] transition-colors">Editorial</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 z-0">
          <img 
            src="/__mockup/images/sa-hero.jpg" 
            alt="Hero background" 
            className="w-full h-full object-cover opacity-30 object-center mix-blend-luminosity scale-105 animate-[slowZoom_20s_ease-out_forwards]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/20 via-transparent to-[#0A0A0A]"></div>
        </div>

        <div className="relative z-10 w-full flex flex-col items-center justify-center">
          
          <div className="font-['Space_Mono'] text-xs uppercase tracking-[0.3em] mb-12 text-white/70 animate-fade-in">
            Season 1 ✦ Now Live
          </div>

          <div className="relative w-full max-w-[1200px] flex flex-col items-center select-none perspective-[1000px]">
            {/* Background Offset Copy */}
            <div 
              className="absolute top-[-30%] left-[-5%] text-[15vw] leading-[0.8] font-['Big_Shoulders_Display'] font-black uppercase text-white/10 blur-[2px] -rotate-6 tracking-tighter"
              style={{ transform: "translateZ(-100px)" }}
            >
              CONVICTION
            </div>

            {/* Main Center Copy */}
            <div className="relative text-[18vw] leading-[0.75] font-['Big_Shoulders_Display'] font-black uppercase text-white tracking-tighter mix-blend-screen drop-shadow-2xl">
              CONVICTION
              <div className="absolute top-1/2 left-[-10%] right-[-10%] h-[1vw] bg-[#E00000] -translate-y-1/2 -rotate-2 mix-blend-screen"></div>
            </div>

            {/* Mirrored Bottom Copy */}
            <div 
              className="absolute top-[80%] text-[15vw] leading-[0.8] font-['Big_Shoulders_Display'] font-black uppercase text-white/15 scale-y-[-1] tracking-tighter blur-[1px]"
              style={{ transform: "rotateX(180deg) translateZ(-50px)" }}
            >
              CONVICTION
            </div>
            
            <div className="mt-8 text-4xl md:text-6xl font-['Fjalla_One'] uppercase tracking-wide text-white drop-shadow-lg z-20">
              YOU CAN WEAR
            </div>
          </div>

          <div className="mt-20 flex flex-col sm:flex-row gap-6 z-20">
            <button className="bg-[#E00000] text-white px-8 py-4 font-['Space_Mono'] text-sm font-bold uppercase tracking-widest hover:bg-white hover:text-[#0A0A0A] transition-colors border border-[#E00000] hover:border-white">
              SHOP THE DROP
            </button>
            <button className="bg-transparent text-white px-8 py-4 font-['Space_Mono'] text-sm font-bold uppercase tracking-widest border border-white hover:bg-white hover:text-[#0A0A0A] transition-colors">
              EXPLORE CORE
            </button>
          </div>

        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce">
          <div className="w-[1px] h-12 bg-gradient-to-b from-white/50 to-transparent"></div>
        </div>
      </section>

      {/* Marquee Ticker */}
      <div className="w-full bg-[#E00000] py-4 border-y border-[#0A0A0A] overflow-hidden flex whitespace-nowrap">
        <div className="animate-[marquee_20s_linear_infinite] flex items-center gap-4 text-white font-['Space_Mono'] text-lg font-bold uppercase tracking-widest">
          <span>Made to order ✦ No restocks ✦ Activist streetwear ✦ Finite drops ✦ Refuse to look away ✦ Sweet Agitator ✦ </span>
          <span>Made to order ✦ No restocks ✦ Activist streetwear ✦ Finite drops ✦ Refuse to look away ✦ Sweet Agitator ✦ </span>
        </div>
      </div>

      {/* Manifesto Section */}
      <section className="relative min-h-[90vh] flex items-center py-32 px-6 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 w-full max-w-7xl mx-auto items-center relative">
          
          <RevealOnScroll delay={100}>
            <div className="text-4xl md:text-5xl lg:text-7xl font-['Fjalla_One'] leading-[1.1] uppercase">
              "Sweet Agitator exists for people who have crossed that line of awareness and can't comfortably step back over it."
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={300} className="md:border-l border-[#E00000] md:pl-16 h-full flex items-center">
            <div className="text-3xl md:text-4xl font-['Space_Mono'] text-white/60 leading-tight">
              Not a mood.<br/>
              Not a vibe.<br/>
              <span className="text-white">A position.</span>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="py-24 px-6 md:px-16 lg:px-24">
        <RevealOnScroll>
          <div className="flex justify-between items-end mb-16 border-b border-white/20 pb-6">
            <h2 className="text-5xl md:text-7xl font-['Big_Shoulders_Display'] uppercase font-black tracking-tighter">
              Drop 01
            </h2>
            <div className="font-['Space_Mono'] text-sm text-[#E00000] uppercase tracking-widest">
              Limited Edition
            </div>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
          {[
            { name: "The Juggler", img: "/__mockup/images/sa-product-1.jpg", price: "$35" },
            { name: "The Acrobat", img: "/__mockup/images/sa-acrobat.jpg", price: "$33.50" },
            { name: "The Trapeze", img: "/__mockup/images/sa-dress.jpg", price: "$30" },
            { name: "The Circus", img: "/__mockup/images/sa-product-3.jpg", price: "$20" }
          ].map((product, idx) => (
            <RevealOnScroll key={idx} delay={idx * 150} className="group cursor-pointer">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#111] mb-6 border border-transparent transition-colors duration-500 group-hover:border-[#E00000]">
                <img 
                  src={product.img} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100 mix-blend-luminosity group-hover:mix-blend-normal"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <span className="font-['Space_Mono'] text-white border border-white px-6 py-3 uppercase tracking-widest text-sm translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-100">
                    VIEW PIECE
                  </span>
                </div>
                <div className="absolute top-4 right-4 bg-[#E00000] text-white text-[10px] font-['Space_Mono'] px-2 py-1 uppercase tracking-widest">
                  Made to order
                </div>
              </div>
              <div className="flex justify-between items-baseline">
                <h3 className="text-3xl font-['Fjalla_One'] uppercase">{product.name}</h3>
                <span className="font-['Space_Mono'] text-lg text-white/60">{product.price}</span>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Editorial Section */}
      <section className="py-32 px-6 md:px-16 lg:px-24 bg-[#111] border-y border-white/5">
        <RevealOnScroll>
          <div className="text-center mb-20 max-w-3xl mx-auto">
            <h2 className="text-6xl md:text-9xl font-['Fjalla_One'] uppercase leading-[0.8] mb-6">THE EDITORIAL</h2>
            <p className="font-['Space_Mono'] text-white/50 text-lg">Dispatches from the intersection of fashion, politics, and resistance.</p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {[
            { title: "The Aesthetics of Dissent", excerpt: "How protest movements shape the visual language of the streets, and why co-opting it is a betrayal of the cause." },
            { title: "Against Fast Fashion", excerpt: "Overproduction is an act of violence. Why making garments to order is the only ethical path forward in a burning world." }
          ].map((post, i) => (
            <RevealOnScroll key={i} delay={i * 200} className="group cursor-pointer">
              <div className="border-t border-white/20 pt-6 group-hover:border-[#E00000] transition-colors duration-500">
                <h3 className="text-3xl font-['Fjalla_One'] uppercase mb-4 group-hover:text-[#E00000] transition-colors">{post.title}</h3>
                <p className="font-['Space_Mono'] text-white/60 mb-6 leading-relaxed">
                  {post.excerpt}
                </p>
                <span className="text-[#E00000] font-['Space_Mono'] text-sm uppercase tracking-widest font-bold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                  READ <span className="text-lg">→</span>
                </span>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Closing Statement */}
      <section className="h-[90vh] flex flex-col items-center justify-center px-6 text-center">
        <RevealOnScroll>
          <h2 className="text-7xl md:text-[10vw] font-['Big_Shoulders_Display'] uppercase font-black tracking-tighter leading-none mb-8">
            WEAR YOUR TRUTH<span className="text-[#E00000]">.</span>
          </h2>
          
          <p className="font-['Space_Mono'] text-xl text-white/70 mb-12 uppercase tracking-widest">
            Season 1 is live. Made to order. Ships in 3–7 days.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="bg-white text-[#0A0A0A] px-10 py-5 font-['Space_Mono'] text-base font-bold uppercase tracking-widest hover:bg-[#E00000] hover:text-white transition-colors border border-white hover:border-[#E00000]">
              SHOP THE DROP
            </button>
            <button className="bg-transparent text-white px-10 py-5 font-['Space_Mono'] text-base font-bold uppercase tracking-widest border border-white/30 hover:border-white transition-colors">
              READ MANIFESTO
            </button>
          </div>
        </RevealOnScroll>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6 md:px-16 flex flex-col md:flex-row justify-between items-center gap-6 font-['Space_Mono'] text-xs text-white/40 uppercase">
        <div>© {new Date().getFullYear()} Sweet Agitator. All rights reserved.</div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Instagram</a>
          <a href="#" className="hover:text-white transition-colors">Twitter</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes slowZoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
      `}} />
    </div>
  );
}

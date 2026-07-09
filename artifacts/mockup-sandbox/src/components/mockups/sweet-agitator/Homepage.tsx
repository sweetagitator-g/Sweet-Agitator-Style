import React, { useEffect, useRef } from "react";

const RevealOnScroll = ({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = setTimeout(() => {
              entry.target.classList.add("opacity-100", "translate-y-0");
              entry.target.classList.remove("opacity-0", "translate-y-8");
            }, delay);
            timeouts.push(id);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    if (ref.current) observer.observe(ref.current);

    return () => {
      observer.disconnect();
      timeouts.forEach(clearTimeout);
    };
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-0 translate-y-8 ${className}`}
    >
      {children}
    </div>
  );
};

const products = [
  {
    name: "The Juggler",
    sub: "Roberts — No. 01",
    img: "/__mockup/images/sa-product-1.jpg",
    price: "$35.00",
    tag: "#NOKINGS",
  },
  {
    name: "The Acrobat",
    sub: "V-Neck — Season 1",
    img: "/__mockup/images/sa-acrobat.jpg",
    price: "$33.50",
    tag: "Core",
  },
  {
    name: "The Gorsuch",
    sub: "Gorsuch — No. 03",
    img: "/__mockup/images/sa-product-2.jpg",
    price: "$35.00",
    tag: "#NOKINGS",
  },
  {
    name: "The Trapeze",
    sub: "Protest Dress",
    img: "/__mockup/images/sa-dress.jpg",
    price: "$30.00",
    tag: "Drop 01",
  },
  {
    name: "The Circus",
    sub: "Tote — Season 1",
    img: "/__mockup/images/sa-product-3.jpg",
    price: "$20.00",
    tag: "#NOKINGS",
  },
];

function ProductCard({
  product,
  className = "",
  imgClass = "",
}: {
  product: (typeof products)[0];
  className?: string;
  imgClass?: string;
}) {
  return (
    <a
      href="#"
      className={`group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E00000] ${className}`}
      aria-label={`${product.name} — ${product.sub}, ${product.price}`}
    >
      {/* Image */}
      <div className={`relative overflow-hidden bg-[#111] ${imgClass}`}>
        <img
          src={product.img}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/40 transition-colors duration-500 flex items-end p-5 pointer-events-none">
          <span className="font-['Space_Mono'] text-white text-xs uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400 delay-75">
            ORDER →
          </span>
        </div>
        {/* Tag */}
        <div className="absolute top-4 left-4 font-['Space_Mono'] text-[10px] uppercase tracking-widest px-2 py-1 bg-[#E00000] text-white">
          {product.tag}
        </div>
      </div>
      {/* Meta */}
      <div className="pt-4 flex items-baseline justify-between">
        <div>
          <div className="font-['Fjalla_One'] text-xl uppercase text-white leading-tight tracking-wide">
            {product.name}
          </div>
          <div className="font-['Space_Mono'] text-[11px] text-white/40 uppercase tracking-widest mt-0.5">
            {product.sub}
          </div>
        </div>
        <div className="font-['Space_Mono'] text-sm text-white/60 ml-4 shrink-0">
          {product.price}
        </div>
      </div>
    </a>
  );
}

export default function Homepage() {
  return (
    <div className="bg-[#0A0A0A] text-white min-h-screen font-sans selection:bg-[#E00000] selection:text-white overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 border-b border-white/5 bg-[#0A0A0A]/90 backdrop-blur-sm">
        <img
          src="/__mockup/images/sa-logo.png"
          alt="Sweet Agitator"
          className="h-8 object-contain filter invert"
        />
        <div className="flex items-center gap-8 font-['Space_Mono'] text-[11px] uppercase tracking-widest text-white/60">
          <a href="#" className="hover:text-white transition-colors">Shop</a>
          <a href="#" className="hover:text-white transition-colors">Manifesto</a>
          <a href="#" className="hover:text-white transition-colors">Editorial</a>
          <a href="#" className="bg-[#E00000] text-white px-4 py-2 hover:bg-white hover:text-[#0A0A0A] transition-colors">
            Drop 01 →
          </a>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative h-screen w-full overflow-hidden">
        <img
          src="/__mockup/images/sa-hero.jpg"
          alt="Sweet Agitator"
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ animation: "slowZoom 18s ease-out forwards" }}
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/30 via-[#0A0A0A]/20 to-[#0A0A0A]" />

        {/* Hero text — bottom left */}
        <div className="absolute bottom-16 left-8 right-8 md:left-16 z-10">
          <div className="font-['Space_Mono'] text-[11px] uppercase tracking-[0.3em] text-white/50 mb-4">
            Season 1 — Now Live
          </div>
          <h1 className="font-['Fjalla_One'] text-5xl md:text-7xl lg:text-8xl uppercase leading-[1] text-white max-w-2xl mb-8">
            Wear Your<br />
            Conviction<span className="text-[#E00000]">.</span>
          </h1>
          <div className="flex items-center gap-5">
            <a
              href="#shop"
              className="bg-[#E00000] text-white px-7 py-3.5 font-['Space_Mono'] text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-[#0A0A0A] transition-colors"
            >
              Shop the Drop
            </a>
            <a
              href="#"
              className="text-white/60 font-['Space_Mono'] text-xs uppercase tracking-widest hover:text-white transition-colors"
            >
              Read Manifesto →
            </a>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 right-8 font-['Space_Mono'] text-[10px] uppercase tracking-widest text-white/30 flex flex-col items-center gap-3">
          <div className="w-[1px] h-10 bg-gradient-to-b from-white/30 to-transparent" />
          <span style={{ writingMode: "vertical-rl" }}>Scroll</span>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="w-full bg-[#E00000] py-3.5 overflow-hidden">
        <div
          className="flex whitespace-nowrap"
          style={{ animation: "marquee 22s linear infinite" }}
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="font-['Space_Mono'] text-sm font-bold uppercase tracking-widest text-white flex items-center gap-0"
            >
              Made to order&nbsp;&nbsp;✦&nbsp;&nbsp;No restocks&nbsp;&nbsp;✦&nbsp;&nbsp;Activist streetwear&nbsp;&nbsp;✦&nbsp;&nbsp;Finite drops&nbsp;&nbsp;✦&nbsp;&nbsp;Refuse to look away&nbsp;&nbsp;✦&nbsp;&nbsp;Sweet Agitator&nbsp;&nbsp;✦&nbsp;&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ── SHOP — GALLERY ── */}
      <section id="shop" className="px-6 md:px-10 pt-20 pb-10">

        {/* Section label */}
        <RevealOnScroll>
          <div className="flex items-end justify-between mb-10 border-b border-white/10 pb-5">
            <div>
              <div className="font-['Space_Mono'] text-[10px] uppercase tracking-[0.3em] text-[#E00000] mb-2">
                #NOKINGS — Season 1
              </div>
              <h2 className="font-['Big_Shoulders_Display'] font-black text-4xl md:text-6xl uppercase tracking-tighter leading-none">
                The Collection
              </h2>
            </div>
            <div className="font-['Space_Mono'] text-[11px] text-white/40 uppercase tracking-widest hidden md:block">
              5 Pieces — Made to Order
            </div>
          </div>
        </RevealOnScroll>

        {/* Row 1: Asymmetric — large feature (2/3) + standard (1/3) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6">
          <RevealOnScroll delay={0} className="col-span-1 sm:col-span-2">
            <ProductCard
              product={products[0]}
              imgClass="aspect-[4/3] sm:aspect-[16/10]"
            />
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <ProductCard
              product={products[1]}
              imgClass="aspect-[3/4]"
            />
          </RevealOnScroll>
        </div>

        {/* Row 2: Three equal columns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          {products.slice(2).map((product, idx) => (
            <RevealOnScroll key={product.name} delay={idx * 80}>
              <ProductCard
                product={product}
                imgClass="aspect-[3/4]"
              />
            </RevealOnScroll>
          ))}
        </div>

      </section>

      {/* ── EDITORIAL BEAT ── */}
      <RevealOnScroll>
        <section className="px-6 md:px-10 py-24 border-t border-white/10">
          <div className="max-w-4xl">
            <div className="font-['Space_Mono'] text-[10px] uppercase tracking-[0.3em] text-[#E00000] mb-6">
              On Clothing and Complicity
            </div>
            <blockquote className="font-['Fjalla_One'] text-3xl md:text-5xl uppercase leading-[1.1] text-white mb-8">
              "For people who have crossed that line of awareness and can't comfortably step back over it."
            </blockquote>
            <div className="flex items-center gap-6">
              <div className="h-[1px] w-12 bg-[#E00000]" />
              <a href="#" className="font-['Space_Mono'] text-xs uppercase tracking-widest text-white/50 hover:text-white transition-colors">
                Read the Manifesto →
              </a>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* ── CLOSING CTA ── */}
      <RevealOnScroll>
        <section className="px-6 md:px-10 py-20 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <h3 className="font-['Big_Shoulders_Display'] font-black text-4xl md:text-6xl uppercase tracking-tighter leading-none">
              Made to order<span className="text-[#E00000]">.</span><br />
              Ships in 3–7 days<span className="text-[#E00000]">.</span>
            </h3>
            <p className="font-['Space_Mono'] text-xs text-white/40 uppercase tracking-widest mt-4">
              No restocks. No reprints. Finite by design.
            </p>
          </div>
          <a
            href="#shop"
            className="shrink-0 bg-white text-[#0A0A0A] px-10 py-5 font-['Space_Mono'] text-sm font-bold uppercase tracking-widest hover:bg-[#E00000] hover:text-white transition-colors border border-white hover:border-[#E00000]"
          >
            Shop Now →
          </a>
        </section>
      </RevealOnScroll>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/10 py-7 px-6 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4 font-['Space_Mono'] text-[11px] text-white/30 uppercase tracking-widest">
        <span>© {new Date().getFullYear()} Sweet Agitator</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Instagram</a>
          <a href="#" className="hover:text-white transition-colors">Substack</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes slowZoom {
          0%   { transform: scale(1); }
          100% { transform: scale(1.06); }
        }
      ` }} />

    </div>
  );
}

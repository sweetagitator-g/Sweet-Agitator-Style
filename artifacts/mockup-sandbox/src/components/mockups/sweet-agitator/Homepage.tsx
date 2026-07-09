import React, { useEffect, useRef, useState } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// LOADER — square-particle static "signal" + wordmark assembly + hard wipe
// (Organic-feeling noise, kept true to the brand's zero-softness rule: only
// square particles, hard edges, red/white/black only.)
// ─────────────────────────────────────────────────────────────────────────────
const BRAND_TEXT = ["SWEET", "AGITATOR"];

function Loader({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"static" | "text" | "sweep">("static");
  const [progress, setProgress] = useState(0);
  const [charsMask, setCharsMask] = useState<boolean[][]>([
    new Array(BRAND_TEXT[0].length).fill(false),
    new Array(BRAND_TEXT[1].length).fill(false),
  ]);
  const rafRef = useRef<number>(0);
  const isMounted = useRef(true);

  // — Canvas particle static —
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const setSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setSize();
    window.addEventListener("resize", setSize);

    type P = { x: number; y: number; vx: number; vy: number; size: number; color: string; life: number; maxLife: number };

    const make = (): P => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 2.5,
      vy: (Math.random() - 0.5) * 2.5,
      size: Math.ceil(Math.random() * 2.5),
      color: Math.random() > 0.72 ? "#E00000" : "#ffffff",
      life: Math.random() * 60,
      maxLife: 50 + Math.random() * 70,
    });

    const particles: P[] = Array.from({ length: 220 }, make);

    const draw = () => {
      ctx.fillStyle = "#0A0A0A";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.life++;
        if (p.life >= p.maxLife) Object.assign(p, make());
        p.x += p.vx;
        p.y += p.vy;
        const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.85;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", setSize);
    };
  }, []);

  // — Sequencing: progress fill → text assembly → hard wipe → done —
  useEffect(() => {
    isMounted.current = true;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const prog = setInterval(() => {
      if (!isMounted.current) return;
      setProgress((p) => (p < 100 ? Math.min(p + 8 + Math.random() * 6, 100) : p));
    }, 70);

    timers.push(
      setTimeout(() => {
        clearInterval(prog);
        if (!isMounted.current) return;
        setProgress(100);
        setPhase("text");
      }, 950)
    );

    return () => {
      isMounted.current = false;
      clearInterval(prog);
      timers.forEach(clearTimeout);
    };
  }, []);

  // — Text assembly, then sweep —
  useEffect(() => {
    if (phase !== "text") return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    BRAND_TEXT.forEach((word, wi) => {
      word.split("").forEach((_, ci) => {
        const delay = wi * 220 + ci * 55;
        timers.push(
          setTimeout(() => {
            if (!isMounted.current) return;
            setCharsMask((prev) => {
              const next = prev.map((row) => [...row]);
              next[wi][ci] = true;
              return next;
            });
          }, delay)
        );
      });
    });

    const totalDelay = BRAND_TEXT[1].length * 55 + 220 + 600;
    timers.push(
      setTimeout(() => {
        if (!isMounted.current) return;
        setPhase("sweep");
        timers.push(
          setTimeout(() => {
            if (!isMounted.current) return;
            onDone();
          }, 520)
        );
      }, totalDelay)
    );

    return () => timers.forEach(clearTimeout);
  }, [phase]);

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={`Loading Sweet Agitator, ${Math.round(progress)} percent`}
      style={{
        clipPath: phase === "sweep" ? "inset(100% 0 0 0)" : "inset(0 0 0 0)",
        transition: phase === "sweep" ? "clip-path 0.52s cubic-bezier(0.76, 0, 0.24, 1)" : "none",
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-10 pointer-events-none select-none">
        <div className="flex flex-col items-center gap-1">
          {BRAND_TEXT.map((word, wi) => (
            <div
              key={wi}
              className="flex"
              style={{
                fontSize: wi === 0 ? "clamp(2rem, 6vw, 5rem)" : "clamp(3rem, 10vw, 9rem)",
                fontFamily: "'Fjalla One', sans-serif",
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: "-0.02em",
                lineHeight: 1,
                color: wi === 1 ? "#E00000" : "#ffffff",
              }}
            >
              {word.split("").map((char, ci) => (
                <span
                  key={ci}
                  style={{
                    display: "inline-block",
                    opacity: charsMask[wi][ci] ? 1 : 0,
                    transform: charsMask[wi][ci] ? "translateY(0)" : "translateY(-12px)",
                    transition: "opacity 0.15s ease, transform 0.2s cubic-bezier(0.16,1,0.3,1)",
                  }}
                >
                  {char}
                </span>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-3 w-52">
          <div className="w-full h-[1px] bg-white/15 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#E00000]"
              style={{ width: `${progress}%`, transition: "width 0.08s linear" }}
            />
          </div>
          <div
            className="text-white/35 uppercase tracking-[0.3em]"
            style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px" }}
          >
            Season 01 — {Math.round(progress)}%
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCROLL REVEAL
// ─────────────────────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────────────────────────────────────────
const products = [
  { name: "The Juggler", sub: "Roberts — No. 01", img: "/__mockup/images/sa-product-1.jpg", price: "$35.00", tag: "#NOKINGS" },
  { name: "The Acrobat", sub: "V-Neck — Season 1", img: "/__mockup/images/sa-acrobat.jpg", price: "$33.50", tag: "Core" },
  { name: "The Gorsuch", sub: "Gorsuch — No. 03", img: "/__mockup/images/sa-product-2.jpg", price: "$35.00", tag: "#NOKINGS" },
  { name: "The Trapeze", sub: "Protest Dress", img: "/__mockup/images/sa-dress.jpg", price: "$30.00", tag: "Drop 01" },
  { name: "The Circus", sub: "Tote — Season 1", img: "/__mockup/images/sa-product-3.jpg", price: "$20.00", tag: "#NOKINGS" },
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
      <div className={`relative overflow-hidden bg-[#111] ${imgClass}`}>
        <img
          src={product.img}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/40 transition-colors duration-500 flex items-end p-5 pointer-events-none">
          <span className="font-['Space_Mono'] text-white text-xs uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400 delay-75">
            ORDER →
          </span>
        </div>
        <div className="absolute top-4 left-4 font-['Space_Mono'] text-[10px] uppercase tracking-widest px-2 py-1 bg-[#E00000] text-white">
          {product.tag}
        </div>
      </div>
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

// ─────────────────────────────────────────────────────────────────────────────
// HERO — mouse-tracked depth layers (bg image / ghost type / mirrored type /
// red accent all drift at different rates, mirroring the Shopify effect but
// tuned to the brand's harder, more confrontational register)
// ─────────────────────────────────────────────────────────────────────────────
function Hero({ isReady }: { isReady: boolean }) {
  const bgImgRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isReady) return;

    let mouseX = 0;
    let mouseY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const layers: { ref: React.RefObject<HTMLDivElement | null>; px: number; py: number }[] = [
      { ref: bgImgRef, px: 18, py: 12 },
      { ref: ghostRef, px: 45, py: 28 },
      { ref: mirrorRef, px: 58, py: 36 },
      { ref: accentRef, px: 72, py: 48 },
      { ref: contentRef, px: 8, py: 5 },
    ];

    let ticking = false;

    const tick = () => {
      curX += (mouseX - curX) * 0.055;
      curY += (mouseY - curY) * 0.055;
      for (const { ref, px, py } of layers) {
        if (ref.current) {
          ref.current.style.transform = `translate(${curX * px}px, ${curY * py}px)`;
        }
      }
      // Stop the loop once the layers have settled close enough to the
      // target position instead of animating forever while idle.
      const settled = Math.abs(mouseX - curX) < 0.001 && Math.abs(mouseY - curY) < 0.001;
      if (settled) {
        ticking = false;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const ensureTicking = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMoveAndTick = (e: MouseEvent) => {
      onMove(e);
      ensureTicking();
    };
    window.addEventListener("mousemove", onMoveAndTick);
    ensureTicking();

    return () => {
      window.removeEventListener("mousemove", onMoveAndTick);
      cancelAnimationFrame(rafId);
    };
  }, [isReady]);

  return (
    <section className="relative h-screen w-full overflow-hidden" aria-label="Hero">
      {/* Background image — slowest layer */}
      <div ref={bgImgRef} className="absolute inset-[-3%] z-0" style={{ willChange: "transform" }}>
        <img
          src="/__mockup/images/sa-hero.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/50 via-[#0A0A0A]/20 to-[#0A0A0A]" />
        <div className="absolute inset-0 bg-[#0A0A0A]/30" />
      </div>

      {/* Ghost type — deep background */}
      <div
        ref={ghostRef}
        aria-hidden="true"
        className="absolute inset-0 z-[1] flex items-center justify-center pointer-events-none select-none"
        style={{ willChange: "transform" }}
      >
        <div
          className="font-['Big_Shoulders_Display'] font-black uppercase leading-none text-white/[0.04] text-center"
          style={{ fontSize: "clamp(8rem, 28vw, 28rem)", letterSpacing: "-0.04em" }}
        >
          CONVICTION
        </div>
      </div>

      {/* Mirrored type */}
      <div
        ref={mirrorRef}
        aria-hidden="true"
        className="absolute inset-0 z-[2] flex items-end justify-center pb-[12%] pointer-events-none select-none"
        style={{ willChange: "transform" }}
      >
        <div
          className="font-['Big_Shoulders_Display'] font-black uppercase text-white/[0.07] text-center"
          style={{
            fontSize: "clamp(4rem, 16vw, 18rem)",
            letterSpacing: "-0.04em",
            transform: "scaleY(-1)",
            lineHeight: 1,
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 80%)",
            WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 80%)",
          }}
        >
          CONVICTION
        </div>
      </div>

      {/* Red accent slash — fastest layer */}
      <div
        ref={accentRef}
        aria-hidden="true"
        className="absolute z-[3] pointer-events-none"
        style={{
          top: "38%",
          right: "8%",
          width: "1px",
          height: "22vh",
          background: "linear-gradient(to bottom, transparent, #E00000, transparent)",
          willChange: "transform",
        }}
      />

      {/* Main content — nearly static, bottom-left anchor */}
      <div
        ref={contentRef}
        className="absolute bottom-0 left-0 right-0 z-[10] px-8 md:px-16 pb-16"
        style={{ willChange: "transform" }}
      >
        <div
          className="font-['Space_Mono'] uppercase text-white/50 mb-4 tracking-[0.3em]"
          style={{ fontSize: "11px", opacity: isReady ? 1 : 0, transition: "opacity 0.8s ease 0.4s" }}
        >
          Season 1 — Now Live
        </div>
        <h1
          className="font-['Fjalla_One'] uppercase text-white leading-[1] mb-8"
          style={{
            fontSize: "clamp(3rem, 8vw, 8rem)",
            opacity: isReady ? 1 : 0,
            transform: isReady ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.9s ease 0.5s, transform 0.9s cubic-bezier(0.16,1,0.3,1) 0.5s",
          }}
        >
          Wear Your<br />
          Conviction<span style={{ color: "#E00000" }}>.</span>
        </h1>
        <div
          className="flex items-center gap-6"
          style={{
            opacity: isReady ? 1 : 0,
            transform: isReady ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 0.8s ease 0.7s, transform 0.8s cubic-bezier(0.16,1,0.3,1) 0.7s",
          }}
        >
          <a
            href="#shop"
            className="bg-[#E00000] text-white font-['Space_Mono'] font-bold uppercase tracking-widest hover:bg-white hover:text-[#0A0A0A] transition-colors px-7 py-3.5"
            style={{ fontSize: "12px" }}
          >
            Shop the Drop
          </a>
          <a
            href="#"
            className="text-white/60 font-['Space_Mono'] uppercase tracking-widest hover:text-white transition-colors"
            style={{ fontSize: "12px" }}
          >
            Read Manifesto →
          </a>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        aria-hidden="true"
        className="absolute bottom-8 right-8 z-10 flex flex-col items-center gap-3 font-['Space_Mono'] text-white/30 uppercase tracking-widest"
        style={{ fontSize: "10px", writingMode: "vertical-rl" }}
      >
        <div className="w-[1px] h-10 bg-gradient-to-b from-white/30 to-transparent mb-1" />
        Scroll
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HOMEPAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function Homepage() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="bg-[#0A0A0A] text-white min-h-screen font-sans selection:bg-[#E00000] selection:text-white overflow-x-hidden">
      {!loaded && <Loader onDone={() => setLoaded(true)} />}

      {/* Page content — kept out of the accessibility tree and tab order while the loader is active */}
      <div
        aria-hidden={!loaded}
        // @ts-ignore -- `inert` is a valid HTML attribute; not yet in this TS/React version's JSX typings
        inert={!loaded ? true : undefined}
      >
      {/* ── NAV ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 border-b border-white/5 bg-[#0A0A0A]/90 backdrop-blur-sm"
        style={{ opacity: loaded ? 1 : 0, transition: "opacity 0.6s ease 0.3s" }}
      >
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
      <Hero isReady={loaded} />

      {/* ── TICKER ── */}
      <div className="w-full bg-[#E00000] py-3.5 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: "marquee 22s linear infinite" }}>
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
            <ProductCard product={products[0]} imgClass="aspect-[4/3] sm:aspect-[16/10]" />
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <ProductCard product={products[1]} imgClass="aspect-[3/4]" />
          </RevealOnScroll>
        </div>

        {/* Row 2: Three equal columns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          {products.slice(2).map((product, idx) => (
            <RevealOnScroll key={product.name} delay={idx * 80}>
              <ProductCard product={product} imgClass="aspect-[3/4]" />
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
      ` }} />
      </div>

    </div>
  );
}

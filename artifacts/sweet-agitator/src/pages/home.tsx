import { useEffect, useRef, useState } from "react";
import { useListProducts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Marquee } from "@/components/marquee";

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const BRAND_LINES = ["SWEET", "AGITATOR"];

function getProductBadge(tags: string[]): string {
  if (tags.includes("current-drop")) return "THE DROP";
  if (tags.includes("#NOKINGS")) return "#NOKINGS";
  if (tags.includes("Supreme Circus")) return "ROYAL CIRCUS";
  if (tags.includes("core collection")) return "CORE";
  return "SA";
}

// ─────────────────────────────────────────────────────────────────────────────
// LOADER — square-particle static → wordmark assembly → hard wipe
// ─────────────────────────────────────────────────────────────────────────────
function Loader({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"static" | "text" | "sweep">("static");
  const [progress, setProgress] = useState(0);
  const [charsMask, setCharsMask] = useState<boolean[][]>([
    new Array(BRAND_LINES[0].length).fill(false),
    new Array(BRAND_LINES[1].length).fill(false),
  ]);
  const rafRef = useRef<number>(0);
  const isMounted = useRef(true);

  // Canvas particle static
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

  // Progress fill → text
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

  // Text assembly → sweep
  useEffect(() => {
    if (phase !== "text") return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    BRAND_LINES.forEach((word, wi) => {
      word.split("").forEach((_, ci) => {
        timers.push(
          setTimeout(() => {
            if (!isMounted.current) return;
            setCharsMask((prev) => {
              const next = prev.map((row) => [...row]);
              next[wi][ci] = true;
              return next;
            });
          }, wi * 220 + ci * 55)
        );
      });
    });
    const totalDelay = BRAND_LINES[1].length * 55 + 220 + 600;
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
          {BRAND_LINES.map((word, wi) => (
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
function RevealOnScroll({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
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
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO — 5-layer mouse-tracked depth parallax
// ─────────────────────────────────────────────────────────────────────────────
function Hero({ isReady, heroImgUrl }: { isReady: boolean; heroImgUrl?: string }) {
  const bgImgRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isReady) return;
    let mouseX = 0, mouseY = 0, curX = 0, curY = 0, rafId = 0;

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
      const settled = Math.abs(mouseX - curX) < 0.001 && Math.abs(mouseY - curY) < 0.001;
      if (settled) { ticking = false; return; }
      rafId = requestAnimationFrame(tick);
    };
    const ensureTicking = () => {
      if (!ticking) { ticking = true; rafId = requestAnimationFrame(tick); }
    };
    const onMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      ensureTicking();
    };
    window.addEventListener("mousemove", onMove);
    ensureTicking();
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, [isReady]);

  return (
    <section className="relative h-[calc(100vh-96px)] min-h-[560px] w-full overflow-hidden" aria-label="Hero">
      {/* Background image layer — slowest */}
      <div ref={bgImgRef} className="absolute inset-[-3%] z-0" style={{ willChange: "transform" }}>
        {heroImgUrl ? (
          <img src={heroImgUrl} alt="" aria-hidden="true" className="w-full h-full object-cover object-center" />
        ) : (
          <div className="w-full h-full bg-[#111]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/60 via-[#0A0A0A]/30 to-[#0A0A0A]" />
        <div className="absolute inset-0 bg-[#0A0A0A]/40" />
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

      {/* Main content — bottom-left anchor */}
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
          <Link
            href="/collections/the-drop"
            className="bg-[#E00000] text-white font-['Space_Mono'] font-bold uppercase tracking-widest hover:bg-white hover:text-[#0A0A0A] transition-colors px-7 py-3.5"
            style={{ fontSize: "12px" }}
          >
            Shop the Drop
          </Link>
          <Link
            href="/about"
            className="text-white/60 font-['Space_Mono'] uppercase tracking-widest hover:text-white transition-colors"
            style={{ fontSize: "12px" }}
          >
            Read Manifesto →
          </Link>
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
// PRODUCT CARD
// ─────────────────────────────────────────────────────────────────────────────
interface ProductCardProps {
  handle: string;
  title: string;
  price: string;
  imageUrl?: string;
  tags: string[];
  className?: string;
  imgClass?: string;
}

function ProductCard({ handle, title, price, imageUrl, tags, className = "", imgClass = "" }: ProductCardProps) {
  const badge = getProductBadge(tags);
  return (
    <Link
      href={`/products/${handle}`}
      className={`group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E00000] ${className}`}
    >
      <div className={`relative overflow-hidden bg-[#111] ${imgClass}`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-['Space_Mono'] text-white/20 text-xs">
            SA
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/40 transition-colors duration-500 flex items-end p-5 pointer-events-none">
          <span className="font-['Space_Mono'] text-white text-xs uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 delay-75">
            ORDER →
          </span>
        </div>
        {/* Tag badge */}
        <div className="absolute top-4 left-4 font-['Space_Mono'] text-[10px] uppercase tracking-widest px-2 py-1 bg-[#E00000] text-white">
          {badge}
        </div>
      </div>
      <div className="pt-4 flex items-baseline justify-between">
        <div>
          <div className="font-['Fjalla_One'] text-xl uppercase text-white leading-tight tracking-wide">
            {title}
          </div>
        </div>
        <div className="font-['Space_Mono'] text-sm text-white/60 ml-4 shrink-0">
          ${parseFloat(price).toFixed(2)}
        </div>
      </div>
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HOME PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const { data: products, isLoading: loadingProducts } = useListProducts({ limit: 8 });

  const heroImg = products?.[0]?.images?.[0]?.url;

  return (
    <div className="bg-[#0A0A0A] text-white overflow-x-hidden">
      {!loaded && <Loader onDone={() => setLoaded(true)} />}

      <div
        aria-hidden={!loaded || undefined}
        // @ts-ignore — inert is a valid HTML attribute not yet typed in this TS version
        inert={!loaded ? true : undefined}
      >
        {/* ── HERO ── */}
        <Hero isReady={loaded} heroImgUrl={heroImg} />

        {/* ── TICKER ── */}
        <Marquee />

        {/* ── PRODUCT GALLERY ── */}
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
              <Link
                href="/collections"
                className="font-['Space_Mono'] text-[11px] text-white/40 uppercase tracking-widest hidden md:block hover:text-white transition-colors"
              >
                View All →
              </Link>
            </div>
          </RevealOnScroll>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className={`animate-pulse ${i === 1 ? "sm:col-span-2" : ""}`}>
                  <div className={`bg-white/5 w-full ${i <= 2 ? "aspect-[3/4]" : "aspect-[3/4]"}`} />
                  <div className="h-5 bg-white/5 w-3/4 mt-4" />
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <>
              {/* Row 1: Asymmetric — large feature (2/3) + standard (1/3) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6">
                {products[0] && (
                  <RevealOnScroll delay={0} className="col-span-1 sm:col-span-2">
                    <ProductCard
                      handle={products[0].handle}
                      title={products[0].title}
                      price={products[0].minPrice.amount}
                      imageUrl={products[0].images?.[0]?.url}
                      tags={products[0].tags ?? []}
                      imgClass="aspect-[4/3] sm:aspect-[16/10]"
                    />
                  </RevealOnScroll>
                )}
                {products[1] && (
                  <RevealOnScroll delay={100}>
                    <ProductCard
                      handle={products[1].handle}
                      title={products[1].title}
                      price={products[1].minPrice.amount}
                      imageUrl={products[1].images?.[0]?.url}
                      tags={products[1].tags ?? []}
                      imgClass="aspect-[3/4]"
                    />
                  </RevealOnScroll>
                )}
              </div>

              {/* Row 2: Three equal columns */}
              {products.length > 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                  {products.slice(2, 5).map((product, idx) => (
                    <RevealOnScroll key={product.id} delay={idx * 80}>
                      <ProductCard
                        handle={product.handle}
                        title={product.title}
                        price={product.minPrice.amount}
                        imageUrl={product.images?.[0]?.url}
                        tags={product.tags ?? []}
                        imgClass="aspect-[3/4]"
                      />
                    </RevealOnScroll>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-24 font-['Space_Mono'] text-white/30 border border-dashed border-white/10 uppercase tracking-widest text-xs">
              No inventory found. Check back later.
            </div>
          )}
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
                <Link
                  href="/about"
                  className="font-['Space_Mono'] text-xs uppercase tracking-widest text-white/50 hover:text-white transition-colors"
                >
                  Read the Manifesto →
                </Link>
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
                Ships in 5–8 days<span className="text-[#E00000]">.</span>
              </h3>
              <p className="font-['Space_Mono'] text-xs text-white/40 uppercase tracking-widest mt-4">
                No restocks. No reprints. Finite by design.
              </p>
            </div>
            <Link
              href="/collections"
              className="shrink-0 bg-white text-[#0A0A0A] px-10 py-5 font-['Space_Mono'] text-sm font-bold uppercase tracking-widest hover:bg-[#E00000] hover:text-white transition-colors border border-white hover:border-[#E00000]"
            >
              Shop Now →
            </Link>
          </section>
        </RevealOnScroll>

        {/* ── SUBSCRIBE CTA ── */}
        <RevealOnScroll>
          <section className="px-6 md:px-10 py-20 border-t border-white/10 text-center">
            <div className="max-w-xl mx-auto">
              <div className="font-['Space_Mono'] text-[10px] uppercase tracking-[0.3em] text-[#E00000] mb-4">
                Get Notified
              </div>
              <h3 className="font-['Big_Shoulders_Display'] font-black text-4xl md:text-5xl uppercase tracking-tighter leading-none mb-4">
                Join The Drop List
              </h3>
              <p className="font-['Space_Mono'] text-xs text-white/40 uppercase tracking-widest mb-8">
                Time-sensitive reactive drops tied to current events. They sell out. They don't restock.
              </p>
              <form
                className="flex"
                onSubmit={(e) => { e.preventDefault(); window.location.href = "/subscribe"; }}
              >
                <input
                  type="email"
                  placeholder="YOUR@EMAIL.COM"
                  className="flex-1 bg-transparent border border-white/20 px-5 py-4 font-['Space_Mono'] text-white placeholder:text-white/30 focus:outline-none focus:border-[#E00000] text-xs uppercase tracking-widest"
                  required
                />
                <button
                  type="submit"
                  className="bg-[#E00000] text-white font-['Space_Mono'] font-bold uppercase tracking-widest px-6 py-4 text-xs hover:bg-white hover:text-[#0A0A0A] transition-colors border border-[#E00000] hover:border-white whitespace-nowrap"
                >
                  Alert Me
                </button>
              </form>
            </div>
          </section>
        </RevealOnScroll>
      </div>
    </div>
  );
}

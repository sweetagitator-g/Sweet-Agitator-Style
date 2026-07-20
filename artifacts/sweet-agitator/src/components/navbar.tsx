import { Link } from "wouter";
import { useCart } from "./cart-context";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { setCartOpen, items } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full bg-background/90 backdrop-blur-sm border-b border-white/10">
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        
        {/* Mobile menu button */}
        <button 
          className="md:hidden p-2 -ml-2 text-white hover:text-primary"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-8 items-center text-sm font-mono tracking-widest">
          <Link href="/collections" className="hover:text-primary transition-colors text-white">COLLECTIONS</Link>
          <Link href="/about" className="hover:text-primary transition-colors text-white">MANIFESTO</Link>
          <Link href="/subscribe" className="text-primary hover:text-white transition-colors">THE DROP</Link>
        </nav>

        {/* Logo */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Link href="/" className="text-2xl md:text-3xl font-black tracking-tighter text-white hover:text-primary transition-colors flex items-center gap-2">
            SWEET<span className="text-primary">AGITATOR</span>
          </Link>
        </div>

        {/* Cart */}
        <button 
          className="flex items-center gap-2 p-2 -mr-2 hover:text-primary transition-colors"
          onClick={() => setCartOpen(true)}
          data-testid="button-open-cart"
        >
          <span className="hidden md:inline font-mono text-sm">CART</span>
          <div className="relative">
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-mono h-4 w-4 flex items-center justify-center rounded-none font-bold">
                {totalItems}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-background border-b border-white/10 flex flex-col font-mono text-xl">
          <Link href="/collections" onClick={() => setMobileMenuOpen(false)} className="p-4 border-b border-white/5 hover:text-primary hover:pl-6 transition-all">COLLECTIONS</Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="p-4 border-b border-white/5 hover:text-primary hover:pl-6 transition-all">MANIFESTO</Link>
          <Link href="/subscribe" onClick={() => setMobileMenuOpen(false)} className="p-4 text-primary hover:text-white hover:pl-6 transition-all">THE DROP ALERT</Link>
        </div>
      )}
    </header>
  );
}

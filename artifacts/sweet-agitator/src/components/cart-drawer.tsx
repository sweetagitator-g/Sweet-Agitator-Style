import { Link } from "wouter";
import { useCart } from "./cart-context";
import { X, Minus, Plus, ShoppingBag, Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

export function CartDrawer() {
  const { items, isCartOpen, setCartOpen, removeItem, updateQuantity, checkout, isCheckingOut, cartTotal } = useCart();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        setCartOpen(false);
      }
    };
    
    if (isCartOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isCartOpen, setCartOpen]);

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/80 z-50 transition-opacity duration-300 ${
          isCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer */}
      <div 
        ref={drawerRef}
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-background border-l border-white/10 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold">YOUR RATIONS</h2>
          <button 
            onClick={() => setCartOpen(false)}
            className="text-white hover:text-primary transition-colors"
            data-testid="button-close-cart"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <ShoppingBag size={48} className="text-muted-foreground mb-4" />
              <p className="text-xl">YOUR CART IS EMPTY</p>
              <p className="text-muted-foreground font-mono text-sm">NO CONVICTION SELECTED.</p>
              <button 
                onClick={() => setCartOpen(false)}
                className="mt-8 btn-glitch px-8 py-3 w-full max-w-[200px]"
              >
                BROWSE
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.variantId} className="flex gap-4 border border-white/10 p-4" data-testid={`cart-item-${item.variantId}`}>
                  <div className="w-20 h-24 bg-muted flex-shrink-0 relative overflow-hidden">
                    {item.image ? (
                      <img src={item.image} alt={item.productTitle} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-mono text-muted-foreground">NO IMG</div>
                    )}
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-lg leading-tight line-clamp-2">{item.productTitle}</h3>
                      <p className="text-muted-foreground font-mono text-xs mt-1">{item.title}</p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-white/20 font-mono text-sm">
                        <button 
                          className="px-2 py-1 hover:bg-white/10 hover:text-primary transition-colors"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-2">{item.quantity}</span>
                        <button 
                          className="px-2 py-1 hover:bg-white/10 hover:text-primary transition-colors"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      
                      <div className="flex flex-col items-end">
                        <span className="font-mono font-bold">${(parseFloat(item.price.amount) * item.quantity).toFixed(2)}</span>
                        <button 
                          onClick={() => removeItem(item.variantId)}
                          className="text-xs font-mono text-muted-foreground hover:text-primary underline mt-1"
                        >
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-background">
            <div className="flex justify-between mb-4 font-mono text-sm">
              <span className="text-muted-foreground">SUBTOTAL</span>
              <span className="font-bold text-white">${cartTotal.toFixed(2)} USD</span>
            </div>
            <p className="font-mono text-[10px] text-muted-foreground mb-6">SHIPPING & TAXES CALCULATED AT CHECKOUT.</p>
            
            <button 
              onClick={checkout}
              disabled={isCheckingOut}
              className="btn-glitch-primary w-full py-4 text-xl flex items-center justify-center gap-2"
              data-testid="button-checkout"
            >
              {isCheckingOut ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> 
                  <span>PROCESSING...</span>
                </>
              ) : (
                "CHECKOUT"
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

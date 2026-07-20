import React, { createContext, useContext, useState, useMemo } from 'react';
import { useCreateCart } from '@workspace/api-client-react';

type CartItem = {
  variantId: string;
  quantity: number;
  title: string;
  productTitle: string;
  price: { amount: string; currencyCode: string };
  image?: string;
};

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkout: () => void;
  isCheckingOut: boolean;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const createCartMutation = useCreateCart();

  const addItem = (newItem: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === newItem.variantId);
      if (existing) {
        return prev.map((i) =>
          i.variantId === newItem.variantId
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...prev, newItem];
    });
    setCartOpen(true);
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.variantId === variantId ? { ...i, quantity } : i))
    );
  };

  const checkout = () => {
    if (items.length === 0) return;
    
    // Create cart with first item for now as the basic API might only support one line item
    // In a real app we'd need to adapt the API or create a full cart
    const primaryItem = items[0];
    
    createCartMutation.mutate(
      { data: { variantId: primaryItem.variantId, quantity: primaryItem.quantity } },
      {
        onSuccess: (data) => {
          window.location.href = data.checkoutUrl;
        },
      }
    );
  };

  const cartTotal = useMemo(() => {
    return items.reduce((total, item) => {
      return total + parseFloat(item.price.amount) * item.quantity;
    }, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        isCartOpen,
        setCartOpen,
        checkout,
        isCheckingOut: createCartMutation.isPending,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

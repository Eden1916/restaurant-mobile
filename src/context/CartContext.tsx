import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  image_url: string;
  description: string | null;
  category_name: string;
  is_available: boolean;
};

type Cart = Record<string, number>;

type CartContextValue = {
  // menu data
  menuList: MenuItem[];
  menuLoading: boolean;
  menuError: string;
  retryMenu: () => void;
  // cart
  cart: Cart;
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [cart, setCart] = useState<Cart>({});

  useEffect(() => { fetchMenu(); }, []);

  function fetchMenu() {
    setMenuLoading(true);
    setMenuError("");
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/menu`)
      .then((r) => r.json())
      .then((d) => setMenuList(Array.isArray(d) ? d : []))
      .catch((err) => {
        console.log(err.message);
        setMenuError("Can't fetch the menu items!");
      })
      .finally(() => setMenuLoading(false));
  }

  function addToCart(id: string) {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  function removeFromCart(id: string) {
    setCart((prev) => {
      const current = prev[id] ?? 0;
      if (current <= 1) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: current - 1 };
    });
  }

  function clearCart() {
    setCart({});
  }

  return (
    <CartContext.Provider
      value={{ menuList, menuLoading, menuError, retryMenu: fetchMenu, cart, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

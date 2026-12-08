import type { ReactNode } from "react";
import { BasketProvider } from "@/components/shop/basket-provider";
import "@/components/aiwa-polish.css";
import "@/components/shop/shop.css";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return <BasketProvider>{children}</BasketProvider>;
}

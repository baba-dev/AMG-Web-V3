import type { ReactNode } from "react";
import { BasketProvider } from "@/components/shop/basket-provider";
import { BasketBar } from "@/components/shop/basket-bar";
import { ShopBurstLayer } from "@/components/shop/hero-field-loader";
import "@/components/aiwa-polish.css";
import "@/components/shop/shop.css";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return <BasketProvider>{children}<BasketBar /><ShopBurstLayer /></BasketProvider>;
}

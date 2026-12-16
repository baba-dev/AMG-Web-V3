import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getItem, productPath } from "@/lib/shop/catalog";
import { formatOmr } from "@/lib/shop/pricing";

/** Small "from the shop" link for a stage: item title and its catalogue price, or "custom quote" when it has none. */
export function ShopOffer({ shopId }: { shopId?: string }) {
  const item = shopId ? getItem(shopId) : undefined;
  if (!item) return null;
  return (
    <Link className="ps-offer" href={productPath(item)} data-shop-id={item.id}>
      <span className="ps-offer__tag">IN THE SHOP</span>
      <span className="ps-offer__title">{item.title}</span>
      <span className="ps-offer__price">{item.unitBaisa === null ? "Custom quote" : `from ${formatOmr(item.unitBaisa)}`}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

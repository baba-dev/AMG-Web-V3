import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredFor } from "@/lib/shop/featured";
import { productPath } from "@/lib/shop/catalog";
import { formatOmr } from "@/lib/shop/pricing";
import { shopLaunched } from "@/lib/shop/launch";

// One representative service from each approved service catalogue group.
// The catalogue stays on the server; prices and URLs are never duplicated.
const picks = [
  {key:"branding",art:"identity",color:"#ed9e80"},
  {key:"marketing",art:"signal",color:"#c9b9f5"},
  {key:"tech",art:"digital",color:"#91bce8"},
  {key:"creatives",art:"frame",color:"#e8be75"},
  {key:"it-support",art:"network",color:"#badb93"},
  {key:"events",art:"stage",color:"#e4a6c0"},
].map(p=>{
  const feature=featuredFor(p.key);
  if (!feature?.items.length) throw new Error("Missing homepage shop feature: "+p.key);
  return {...p,item:feature.items[0],categoryHref:feature.href,label:feature.label};
});

export function HomeShop() {
  if (!shopLaunched) return null;
  return <section className="home-chapter home-shop" id="home-shop" data-home-chapter aria-labelledby="home-shop-title">
    <div className="home-chapter__top"><span>AIWA SHOP / SERVICE CATALOGUE</span><span>SHOP / 03</span></div>
    <div className="home-chapter__head">
      <h2 id="home-shop-title">GOOD IDEAS.<br/><em>READY TO GO.</em></h2>
      <p>Start with a clearly scoped service, see what's included and explore the right option for your brief. For larger projects, talk to our team.</p>
    </div>
    <div className="home-shop__ribbon" aria-hidden="true"><span>MAKE IT REAL ✳ MAKE IT REAL ✳ MAKE IT REAL ✳</span></div>
    <ul className="home-shop__grid">
      {picks.map((p,index)=><li className="home-shop__item" key={p.item.id} data-home-reveal style={{"--i":index,"--product-color":p.color} as React.CSSProperties}>
        <Link href={productPath(p.item)} className="home-shop__product">
          <div className="home-shop__art" data-home-art><img src={"/media/home/shop-"+p.art+".svg"} width={800} height={500} alt="" loading="lazy" decoding="async"/><span>0{index+1} / CONCEPT ART</span><ArrowUpRight size={28} aria-hidden="true"/></div>
          <div className="home-shop__copy"><span>{p.item.category}</span><h3>{p.item.title}</h3><p>{p.item.summary}</p>
            <strong className="home-shop__price">{p.item.unitBaisa===null?"Request a quote": "From "+formatOmr(p.item.unitBaisa)}</strong>
            {p.item.unitBaisa!==null && <small>Excl. VAT / {p.item.unitLabel}</small>}
          </div>
        </Link>
        <Link href={p.categoryHref} className="home-shop__category">Explore {p.label} services <ArrowUpRight size={16} aria-hidden="true"/></Link>
      </li>)}
    </ul>
    <p className="home-chapter__note">Starting prices and scope follow the current catalogue. Availability and payment options are confirmed on the service page.</p>
    <Link href="/shop" className="home-chapter__link home-chapter__link--solid">EXPLORE THE AIWA SHOP <ArrowUpRight size={22} aria-hidden="true"/></Link>
  </section>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { SearchJsonLd } from "@/components/search-jsonld";
import { ProductBuy } from "@/components/shop/product-buy";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import { getItem, getItemBySlug, productPath, shopItems } from "@/lib/shop/catalog";
import { getDetail } from "@/lib/shop/catalog-detail";
import { shopLaunched } from "@/lib/shop/launch";
import { VAT_PERCENT, formatOmr } from "@/lib/shop/pricing";
import { hasProductMedia, productMediaPath } from "@/lib/shop/product-media";
import { CATEGORY_IMAGE_SIZE, categoryImagePath, productDescription, productSchema, productTitle } from "@/lib/shop/product-seo";
import { siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return shopItems.map(item => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getItemBySlug((await params).slug);
  if (!item) return { title: "Service not found | Aiwa Media Group", robots: { index: false } };
  const title = productTitle(item), description = productDescription(item);
  const bespoke = hasProductMedia(item.slug);
  const image = { url: siteUrl(bespoke ? productMediaPath(item.slug) : categoryImagePath(item)), width: bespoke ? 1600 : CATEGORY_IMAGE_SIZE, height: bespoke ? 700 : CATEGORY_IMAGE_SIZE, alt: `${item.title} artwork by Aiwa Media Group` };
  return pageMetadata(productPath(item), {
    title: { absolute: title }, description,
    ...(shopLaunched ? {} : { robots: { index: false, follow: false } }),
    openGraph: { title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  });
}

const faqScope = (title: string) => `What is included in ${title.toLowerCase()}?`;

export default async function ProductPage({ params }: Props) {
  const item = getItemBySlug((await params).slug);
  if (!item) notFound();
  const d = getDetail(item.id);
  const related = d.related.map(id => getItem(id)).filter((x): x is NonNullable<typeof x> => !!x);
  const lead = item.timeline.split(";")[0];
  const faqs = [
    { q: faqScope(item.title), a: `${item.summary}.` },
    { q: `How long does ${item.title.toLowerCase()} take?`, a: `${item.timeline}.` },
    ...(d.options.length ? [{ q: "What can change the final cost?", a: `Options include ${d.options.join("; ").toLowerCase()}. We confirm inclusions, quantities and separate charges before work begins.` }] : []),
  ];
  const priced = item.unitBaisa !== null;
  const bespoke = hasProductMedia(item.slug);
  return (
    <div className="aiwa-site shop-page shop-product-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <SearchJsonLd data={breadcrumbSchema([["Home", "/"], ["Shop", "/shop"], [item.title, productPath(item)]])} />
        <SearchJsonLd data={productSchema(item)} />
        <nav className="shop-crumbs" aria-label="Breadcrumb">
          <ol>
            <li><Link href="/shop">Shop</Link></li>
            <li><Link href={`/shop?category=${item.categorySlug}`}>{item.category}</Link></li>
            <li aria-current="page">{item.title}</li>
          </ol>
        </nav>
        <section className="shop-product" aria-labelledby="product-title">
          <div className="shop-product__main">
            <p className="shop-kicker">{item.department.toUpperCase()} / {item.category.toUpperCase()}</p>
            <h1 id="product-title">{item.title.toUpperCase()}.</h1>
            <p className="shop-product__lead">{item.summary}.</p>
            <p className="shop-item__price shop-product__price">
              {priced ? <><small>from</small><span>{formatOmr(item.unitBaisa!)}</span>{item.unitLabel && <em>/ {item.unitLabel}</em>}</> : <span>Custom quote</span>}
            </p>
            {priced && <p className="shop-product__vat">Excludes {VAT_PERCENT}% VAT, added at checkout. {item.mode === "checkout" ? "Our team confirms the final scope with you after you order." : "Plans and quotes are agreed on WhatsApp before anything is charged."}</p>}
            <ProductBuy item={item} />
          </div>
          <figure className={`shop-product__art${bespoke ? " shop-product__art--bespoke" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bespoke ? productMediaPath(item.slug) : categoryImagePath(item)} width={bespoke ? 1600 : CATEGORY_IMAGE_SIZE} height={bespoke ? 700 : CATEGORY_IMAGE_SIZE} alt={`${item.title} artwork by Aiwa Media Group`} decoding="async" />
          </figure>
        </section>
        <section className="shop-product__facts" aria-label="At a glance">
          <dl>
            <div><dt>Typical timeline</dt><dd>{lead}</dd></div>
            <div><dt>Delivery</dt><dd>{d.delivery}</dd></div>
            <div><dt>Revisions</dt><dd>{d.revisions}</dd></div>
            <div><dt>How you buy</dt><dd>{item.mode === "checkout" ? "Online, paid securely by card" : priced ? "Monthly plan agreed on WhatsApp" : "Quote on WhatsApp"}</dd></div>
          </dl>
        </section>
        <div className="shop-product__body">
          <section aria-labelledby="p-how"><h2 id="p-how">HOW IT WORKS.</h2>
            <ol className="shop-product__steps">{d.workflow.map(step => <li key={step}>{step}</li>)}</ol>
          </section>
          <section aria-labelledby="p-need"><h2 id="p-need">WHAT WE NEED FROM YOU.</h2><p>{d.requirements}.</p></section>
          {d.options.length > 0 && <section aria-labelledby="p-opts"><h2 id="p-opts">OPTIONS THAT AFFECT SCOPE.</h2><ul>{d.options.map(o => <li key={o}>{o}</li>)}</ul></section>}
          <section aria-labelledby="p-out"><h2 id="p-out">NOT INCLUDED.</h2><p>{d.exclusions}.</p></section>
          {d.addons.length > 0 && <section aria-labelledby="p-add"><h2 id="p-add">POPULAR ADD-ONS.</h2><ul>{d.addons.map(o => <li key={o}>{o}</li>)}</ul></section>}
          <section aria-labelledby="p-faq"><h2 id="p-faq">QUESTIONS.</h2>
            <dl className="shop-product__faq">{faqs.map(f => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
          </section>
        </div>
        {related.length > 0 && (
          <section className="shop-product__related" aria-labelledby="p-rel"><h2 id="p-rel">RELATED SERVICES.</h2>
            <ul>{related.map(r => <li key={r.id}><Link href={productPath(r)}>{r.title}<span>{r.category}</span></Link></li>)}</ul>
          </section>
        )}
        <p className="shop-product__back"><Link href="/shop">← ALL SERVICES</Link></p>
      </main>
    </div>
  );
}

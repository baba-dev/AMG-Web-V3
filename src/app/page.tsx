import { pageMetadata } from "@/lib/seo";
import { AiwaHero } from "@/components/aiwa-hero";

export const metadata = pageMetadata("/", {
  openGraph: {
    title: "Aiwa Media Group",
    description: "Ideas that move people. Creative, digital and technology, from Muscat to everywhere.",
    type: "website",
    images: [{ url: "/branding/aiwa-logo.webp", width: 480, height: 172, alt: "Aiwa Media Group official logo" }],
  },
});

export default function Home() {
  return <AiwaHero />;
}

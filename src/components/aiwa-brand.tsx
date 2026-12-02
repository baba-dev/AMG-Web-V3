import Image from "next/image";
import Link from "next/link";
import "./aiwa-brand.css";

/** Shared official brandmark, used by every global header and footer. */
export function AiwaBrand({ placement = "header" }: { placement?: "header" | "footer" }) {
  return (
    <Link href="/" className={`aiwa-brand aiwa-brand--${placement}`} aria-label="Aiwa Media Group home">
      <Image
        className="aiwa-brand__image"
        src="/branding/aiwa-logo.webp"
        alt=""
        width={480}
        height={172}
        unoptimized
        priority={placement === "header"}
      />
    </Link>
  );
}

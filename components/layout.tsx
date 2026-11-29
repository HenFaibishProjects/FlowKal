import Image from "next/image";
import Link from "next/link";
import { ArrowDownLeft, ArrowLeft, MessageCircle } from "lucide-react";
import { whatsappLink } from "../lib/config";

const links = [
  ["/#services", "שירותים"],
  ["/solutions", "פתרונות"],
  ["/playground", "מגרש המשחקים"],
  ["/faq", "שאלות נפוצות"],
] as const;

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="FlowKal, דף הבית" dir="ltr">
      <Image src="/brand/mark.svg" width={39} height={28} alt="" />
      <span>Flow<span>Kal</span></span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="ניווט ראשי">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
        <Link href="/contact" className="header-contact">נדבר? <ArrowDownLeft size={16} aria-hidden /></Link>
      </div>
    </header>
  );
}

export function Closing() {
  return (
    <section className="closing">
      <div className="shell closing-inner">
        <Image src="/brand/mark.svg" width={175} height={120} alt="" />
        <h2>כי לנהל עסק צריך להיות קל.</h2>
        <Link href="/contact" className="button primary">בואו נעשה לכם קל <ArrowLeft size={19} aria-hidden /></Link>
      </div>
    </section>
  );
}

export function Footer() {
  const whatsapp = whatsappLink();
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Brand />
        <nav aria-label="ניווט תחתון">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
        <span>סטודיו לאוטומציה עסקית</span>
      </div>
      {whatsapp && <a className="whatsapp" href={whatsapp} aria-label="לשיחה בוואטסאפ"><MessageCircle size={24} aria-hidden /></a>}
    </footer>
  );
}

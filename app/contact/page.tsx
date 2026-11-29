import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { ContactForm } from "../../components/contact-form";
import { contactConfig, whatsappLink } from "../../lib/config";
import { pageMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta("יצירת קשר", "ספרו לנו מה תרצו לפשט בעסק. אפשר להשאיר פנייה קצרה או לבקש הצעת מחיר.", "/contact");

export default function Contact() {
  const whatsapp = whatsappLink();
  return (
    <section className="shell content-page contact-page">
      <div className="page-intro">
        <p className="eyebrow"><i /> יצירת קשר</p>
        <h1>בואו נעשה לכם קל.</h1>
        <p>איזה תהליך הייתם רוצים לפשט בעסק? ספרו לנו מה קורה היום ואיפה הייתם רוצים להקל על הצוות.</p>
        {whatsapp && <a className="text-link" href={whatsapp}><MessageCircle size={20} aria-hidden /> נדבר בוואטסאפ</a>}
        <Image className="contact-ribbon" src="/brand/studio-ribbon.svg" width={740} height={650} alt="" />
      </div>
      <ContactForm connected={Boolean(contactConfig())} />
    </section>
  );
}

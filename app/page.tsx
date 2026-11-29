import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowDownLeft, ArrowLeft, ArrowUpLeft, AudioLines, Clock3, Coins,
  Globe2, Network, Workflow,
} from "lucide-react";
import { Closing } from "../components/layout";
import { Simulation } from "../components/simulation";
import { industries, services } from "../content/site";
import { pageMeta } from "../lib/seo";

export const metadata = pageMeta("FlowKal | עסק חכם מתחיל בקליק", "סטודיו ישראלי לאוטומציה עסקית, בינה מלאכותית ובניית אתרים. מחברים מערכות ומפשטים תהליכים.", "/");

const worlds = [
  { ...services[0], href: "/automation", icon: Workflow, detail: "פניות נכנסות, משימות ותזכורות עובדות יחד גם כשהיומן מלא." },
  { ...services[1], href: "/ai", icon: AudioLines, detail: "מיון פניות, טיוטות ותשובות מתוך הידע שכבר קיים בעסק." },
  { title: "חיבור מערכות וניהול לקוחות", tagline: "שכל חלקי העסק ידברו באותה שפה.", href: "/automation#crm", icon: Network, detail: "מקום מסודר לפניות, היסטוריית קשר והצעד הבא מול כל לקוח." },
  { ...services[2], href: "/websites", icon: Globe2, detail: "אתרים ודפי נחיתה שמחברים בין הרושם הראשון לטיפול בפנייה." },
];

const steps = [
  ["היכרות", "מקשיבים למה שקורה בעסק ביום רגיל."],
  ["אפיון", "בוחרים תהליך ומשווים בין דרכי פעולה."],
  ["בנייה", "מחברים את הכלים ומרכיבים את התהליך."],
  ["בדיקות", "בודקים את התרחיש הרגיל ואת החריגים."],
  ["מסירה וליווי", "מעבירים תיעוד והדרכה וקובעים יחד את הליווי."],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><i /> סטודיו לאוטומציה עסקית, בינה מלאכותית ואתרים</p>
            <h1>עסק חכם<br />מתחיל <em>בקליק.</em></h1>
            <p className="hero-description">אנחנו מחברים מערכות, מפשטים תהליכים ומשלבים בינה מלאכותית, כדי שתוכלו להתעסק במה שבאמת חשוב.</p>
            <div className="hero-actions">
              <Link href="/contact" className="button primary">בואו נעשה לכם קל <ArrowLeft size={19} aria-hidden /></Link>
              <a href="#flow" className="text-link">גלו מה אפשרי <ArrowDown size={17} aria-hidden /></a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <Image src="/brand/ribbon.svg" alt="" width={760} height={530} preload />
          </div>
        </div>
        <div className="shell hero-rule"><span /><a href="#flow" aria-label="לסימולציה"><ArrowDown size={17} aria-hidden /></a><span /></div>
      </section>

      <section id="flow" className="section section-flow">
        <div className="shell">
          <div className="section-intro split">
            <div><p className="eyebrow"><i /> מהבלגן לזרימה</p><h2>רגע, מי מטפל<br />בכל זה?</h2></div>
            <p>וואטסאפ, מייל, אתר ואינסטגרם. נסו לטפל בפניות בעצמכם, ואז תראו מה קורה כשאותן פניות נכנסות לתהליך מסודר.</p>
          </div>
          <Simulation />
        </div>
      </section>

      <section id="services" className="section services-section">
        <div className="shell">
          <div className="section-intro"><p className="eyebrow"><i /> שירותי הסטודיו</p><h2>מה גורם לעסק לזרום?</h2></div>
          <div className="worlds">
            {worlds.map(({ title, tagline, detail, href, icon: Icon }, i) => (
              <Link key={title} href={href} className={"world world-" + i}>
                <span className="world-art" aria-hidden="true"><Icon size={39} strokeWidth={1.25} /></span>
                <div><h3>{title}</h3><p>{tagline}</p><small>{detail}</small></div>
                <ArrowUpLeft className="world-arrow" size={24} aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section lab-section">
        <div className="shell">
          <div className="section-intro split">
            <div><p className="eyebrow"><i /> מעבדת הקסם</p><h2>זה לא קסם.<br />טוב, אולי קצת.</h2></div>
            <p>כמה שעות אפשר לפנות? מה אפשר להרוויח מטיפול עקבי בפניות? הכניסו את המספרים של העסק וקבלו הערכה משלכם.</p>
          </div>
          <div className="lab-grid">
            <Link href="/playground#time" className="lab-card lab-clock">
              <Clock3 size={84} strokeWidth={1} className="lab-illustration" aria-hidden />
              <div><h3>בנק הזמן</h3><p>גלו כמה זמן העבודה הידנית לוקחת וכמה ממנו אפשר לפנות.</p></div>
              <span>למחשבון הזמן <ArrowLeft size={18} aria-hidden /></span>
            </Link>
            <Link href="/playground#revenue" className="lab-card lab-coins">
              <Coins size={84} strokeWidth={1} className="lab-illustration" aria-hidden />
              <div><h3>כסף בין הכיסאות</h3><p>חשבו מה יכול להיות הערך של פניות שחוזרות לטיפול.</p></div>
              <span>למחשבון ההכנסות <ArrowLeft size={18} aria-hidden /></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section industries-section">
        <div className="shell">
          <div className="section-intro split">
            <div><p className="eyebrow"><i /> פתרונות לפי ענף</p><h2>לכל עסק יש<br />דרך לזרום.</h2></div>
            <p>בחנות זה יכול להיות עדכון הזמנה. במרפאה, תזכורת לפגישה. בחרו את סוג העסק שלכם כדי לראות תהליך לדוגמה.</p>
          </div>
          <div className="industry-links">
            {industries.map(({ id, name }) => <Link href={"/solutions#" + id} key={id}>{name} <ArrowDownLeft size={18} aria-hidden /></Link>)}
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="shell">
          <div className="section-intro split">
            <div><p className="eyebrow"><i /> שיטת העבודה שלנו</p><h2>מאחורי הקסם<br />יש אנשים.</h2></div>
            <p>אנחנו מביאים ניסיון מקצועי בפיתוח ובהייטק. בוחרים את הכלים לפי התהליך, ממערכות לניהול לקוחות ועד <bdi>Make</bdi>, <bdi>n8n</bdi> ובינה מלאכותית.</p>
          </div>
          <ol className="process-steps">{steps.map(([title, detail]) => <li key={title}><strong>{title}</strong><p>{detail}</p></li>)}</ol>
        </div>
      </section>
      <Closing />
    </>
  );
}

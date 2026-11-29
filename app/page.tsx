import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownLeft, ArrowLeft, ArrowUpLeft } from "lucide-react";
import { DigitalEmployee } from "../components/digital-employee";
import { SignatureEntrance } from "../components/signature-entrance";
import { Closing } from "../components/layout";
import { Simulation } from "../components/simulation";
import { industries, services } from "../content/site";
import { pageMeta } from "../lib/seo";

export const metadata = pageMeta("FlowKal | עסק חכם מתחיל בקליק", "סטודיו ישראלי לאוטומציה עסקית, בינה מלאכותית ובניית אתרים. מחברים מערכות ומפשטים תהליכים.", "/");

const worlds = [
  { ...services[0], href: "/automation", detail: "פניות נכנסות, משימות ותזכורות עובדות יחד גם כשהיומן מלא." },
  { ...services[1], href: "/ai", detail: "מיון פניות, טיוטות ותשובות מתוך הידע שכבר קיים בעסק." },
  { title: "חיבור מערכות וניהול לקוחות", tagline: "שכל חלקי העסק ידברו באותה שפה.", href: "/automation#crm", detail: "מקום מסודר לפניות, היסטוריית קשר והצעד הבא מול כל לקוח." },
  { ...services[2], href: "/websites", detail: "אתרים ודפי נחיתה שמחברים בין הרושם הראשון לטיפול בפנייה." },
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
            <p className="eyebrow"><i /> סטודיו לאוטומציה עסקית,<br className="hero-eyebrow-break" /> בינה מלאכותית ואתרים</p>
            <h1>עסק חכם<br />מתחיל <em>בקליק<span>.</span></em></h1>
            <p className="hero-description">אנחנו מחברים מערכות, מפשטים תהליכים ומשלבים בינה מלאכותית, כדי שתוכלו להתעסק במה שבאמת חשוב.</p>
            <div className="hero-actions">
              <Link href="/contact" className="button primary">בואו נעשה לכם קל <ArrowLeft size={19} aria-hidden /></Link>
              <a href="#flow" className="text-link">גלו מה אפשרי <ArrowDown size={17} aria-hidden /></a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <SignatureEntrance>
              <Image src="/brand/studio-ribbon.svg" alt="" width={740} height={650} preload />
            </SignatureEntrance>
          </div>
        </div>
        <div className="shell hero-rule" aria-hidden="true"><span /></div>
      </section>

      <section id="flow" className="section section-flow dark-stage">
        <div className="shell flow-layout">
          <div className="section-intro">
            <p className="eyebrow"><i /> מהבלגן לזרימה</p>
            <h2>רגע, מי מטפל בכל זה?</h2>
            <p>וואטסאפ, מייל, אתר ואינסטגרם. נסו לטפל בפניות בעצמכם, ואז תראו מה קורה כשאותן פניות נכנסות לתהליך מסודר.</p>
          </div>
          <Simulation />
        </div>
      </section>

      <section id="services" className="section services-section">
        <div className="shell services-layout">
          <div className="section-intro services-intro">
            <p className="eyebrow"><i /> שירותי הסטודיו</p>
            <h2>מה גורם<br />לעסק לזרום?</h2>
            <svg className="services-illustration" viewBox="0 0 340 165" fill="none" aria-hidden="true">
              <defs><linearGradient id="service-ink"><stop stopColor="#b6acda" /><stop offset=".72" stopColor="#397d73" /><stop offset="1" stopColor="#b8ceac" /></linearGradient></defs>
              <path d="M9 154C103 157 104 34 166 29C213 25 225 77 193 91C153 109 116 51 156 35C222 7 218 153 327 18" stroke="url(#service-ink)" strokeWidth="6" strokeLinecap="round" />
              <path d="M4 145C106 137 102 25 157 22C230 16 232 108 180 101C153 97 141 76 143 57" stroke="#a18eb8" strokeWidth=".8" />
              <path d="M288 61v20m-10-10h20" stroke="#7b7c66" />
            </svg>
          </div>
          <div className="worlds">
            {worlds.map(({ title, tagline, detail, href }) => (
              <Link key={title} href={href} className="world">
                <div><h3>{title}</h3><p>{tagline}</p><small>{detail}</small></div>
                <span className="world-arrow"><ArrowUpLeft size={20} aria-hidden /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DigitalEmployee />

      <section className="section lab-section">
        <div className="shell">
          <div className="section-intro split">
            <div><p className="eyebrow"><i /> מעבדת הקסם</p><h2>זה לא קסם.<br />טוב, אולי קצת.</h2></div>
            <p>כמה שעות אפשר לפנות? מה אפשר להרוויח מטיפול עקבי בפניות? הכניסו את המספרים של העסק וקבלו הערכה משלכם.</p>
          </div>
          <div className="lab-grid">
            <Link href="/playground#time" className="lab-card lab-clock">
              <svg className="lab-illustration" viewBox="0 0 240 180" fill="none" aria-hidden="true">
                <circle cx="117" cy="90" r="68" stroke="currentColor" strokeOpacity=".35" />
                <circle cx="117" cy="90" r="56" stroke="currentColor" strokeDasharray="1 5" />
                <path d="M117 34a56 56 0 1 1-55 66" stroke="currentColor" strokeWidth="13" strokeLinecap="round" />
                <path d="M117 54v36l27 18m-27-18h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M194 40h26m-13-13v26M36 126h16m-8-8v16" stroke="currentColor" />
              </svg>
              <div><h3>בנק הזמן</h3><p>גלו כמה זמן העבודה הידנית לוקחת וכמה ממנו אפשר לפנות.</p></div>
              <span>למחשבון הזמן <ArrowLeft size={18} aria-hidden /></span>
            </Link>
            <Link href="/playground#revenue" className="lab-card lab-coins">
              <svg className="lab-illustration" viewBox="0 0 240 180" fill="none" aria-hidden="true">
                <path d="M13 128C79 151 102 57 168 61c27 2 44 16 56 29M17 145C82 166 114 77 162 79c26 1 39 16 52 23" stroke="currentColor" strokeOpacity=".5" />
                <g stroke="currentColor" strokeWidth="1.5">
                  <circle cx="55" cy="119" r="14" /><circle cx="105" cy="82" r="22" /><circle cx="159" cy="60" r="30" />
                  <circle cx="159" cy="60" r="24" strokeDasharray="2 3" /><path d="M148 60h22m-11-11v22M191 129h19m-9-9v18" />
                </g>
              </svg>
              <div><h3>כסף בין הכיסאות</h3><p>חשבו מה יכול להיות הערך של פניות שחוזרות לטיפול.</p></div>
              <span>למחשבון ההכנסות <ArrowLeft size={18} aria-hidden /></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section industries-section">
        <div className="shell industries-layout">
          <div className="section-intro">
            <p className="eyebrow"><i /> פתרונות לפי ענף</p><h2>לכל עסק יש<br />דרך לזרום.</h2>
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

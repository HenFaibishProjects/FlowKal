"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import {
  bounded, calculateRevenue, calculateTime, number, revenueFields, shekels, timeFields,
} from "../lib/calculators";
import { useContactDraft } from "./contact-draft";

type Field = { key: string; label: string; max: number; step: number; initial: number };

function useCalculator<K extends string>(fields: readonly (Field & { key: K })[]) {
  const [raw, setRaw] = useState<Record<string, string>>({});
  const values = Object.fromEntries(fields.map((field) => [
    field.key, bounded(Number(raw[field.key] ?? field.initial), field.max),
  ])) as Record<K, number>;

  return {
    values,
    field: (key: K) => {
      const field = fields.find((item) => item.key === key)!;
      return <NumberField field={field} raw={raw[key] ?? String(field.initial)}
        set={(value) => setRaw((current) => ({ ...current, [key]: value }))} />;
    },
    reset: () => setRaw({}),
  };
}

function NumberField({ field, raw, set }: { field: Field; raw: string; set: (value: string) => void }) {
  const id = "calc-" + field.key;
  const value = bounded(Number(raw), field.max);
  const slider = field.max === 100 || field.key === "hours";
  return (
    <div className="number-field">
      <div className="number-line">
        <label htmlFor={id}>{field.label}</label>
        <input type="number" dir="ltr" id={id} min={0} max={field.max} step={field.step} value={raw}
        onChange={(event) => set(event.target.value)}
        onBlur={(event) => {
          const value = bounded(event.target.valueAsNumber, field.max);
          set(String(Math.round(value / field.step) * field.step));
        }} />
      </div>
      {slider && <input type="range" className="dial-input" dir="rtl" aria-label={"מחוון: " + field.label}
        min={0} max={field.max} step={field.step} value={value}
        style={{ "--dial": (value / field.max * 100) + "%" } as React.CSSProperties}
        onChange={(event) => set(event.target.value)} />}
    </div>
  );
}

function Share({ text }: { text: string }) {
  const router = useRouter();
  const { setSummary } = useContactDraft();
  function share() {
    // An explicit handoff within the current tab; nothing is submitted here.
    setSummary(text);
    router.push("/contact");
  }
  return <button type="button" className="button result-cta" onClick={share}>הוספת הסיכום לטופס <ArrowLeft size={17} aria-hidden /></button>;
}

const disclaimer = "הערכה להמחשה לפי הנתונים שהזנתם. אינה התחייבות לתוצאה או הצעת מחיר.";
function Amount({ value }: { value: string }) { return <bdi dir="ltr">{value}</bdi>; }

export function TimeCalculator() {
  const calc = useCalculator(timeFields);
  const result = calculateTime(calc.values);
  const [showRoi, setShowRoi] = useState(false);
  const hours = number.format(result.savedHours);
  const annual = shekels.format(result.yearlyValue);
  const savedPercent = result.monthlyHours > 0 ? calc.values.efficiency : 0;
  return (
    <section id="time" className="calculator calculator-time" aria-labelledby="time-title">
      <div className="calc-input">
        <h2 id="time-title">בנק הזמן</h2>
        <p>כמה שעות אפשר להחזיר לעסק בחודש?</p>
        <div className="number-fields">
          {timeFields.slice(0, 4).map(({ key }) => <div key={key}>{calc.field(key)}</div>)}
        </div>
        <button type="button" className="small-action" aria-expanded={showRoi} aria-controls="roi-inputs" onClick={() => setShowRoi(!showRoi)}>
          {showRoi ? "הסתרת עלויות והשקעה" : "חישוב עם עלויות והשקעה"}
        </button>
        <div className="number-fields" id="roi-inputs" hidden={!showRoi}>
          {timeFields.slice(4).map(({ key }) => <div key={key}>{calc.field(key)}</div>)}
        </div>
        <button className="small-action reset-calc" type="button" onClick={calc.reset}><RotateCcw size={16} aria-hidden /> איפוס לערכי ההמחשה</button>
      </div>
      <div className="calc-result time-result">
        <div className="calc-main">
          <div><span>שעות שמתפנות בחודש</span><strong><Amount value={hours} /></strong></div>
          <svg className="clock-art" viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <circle cx="100" cy="100" r="93" className="dial-orbit" />
            <circle cx="100" cy="100" r="82" className="dial-ticks" />
            <circle cx="100" cy="100" r="69" className="dial-bed" />
            <circle cx="100" cy="100" r="69" className="dial-arc" pathLength="100"
              transform="rotate(-90 100 100)" strokeDasharray={savedPercent + " 100"} />
            <g className="dial-hands" style={{ "--angle": (savedPercent * 3.6) + "deg" } as React.CSSProperties}>
              <path d="M100 105V52" /><circle cx="100" cy="100" r="5" />
            </g>
            <path d="M19 25v16m-8-8h16M175 155v22m-11-11h22" className="dial-sparks" />
          </svg>
        </div>
        <div className="comparison">
          <div><span>לפני</span><div><i style={{ width: result.monthlyHours > 0 ? "100%" : "0%" }} /></div><bdi>{number.format(result.monthlyHours)} שע׳</bdi></div>
          <div><span>אחרי</span><div><i style={{ width: (result.monthlyHours > 0 ? 100 - savedPercent : 0) + "%" }} /></div><bdi>{number.format(result.remainingHours)} שע׳</bdi></div>
        </div>
        <dl className="result-list">
          <div><dt>ערך הזמן שמתפנה בחודש</dt><dd><Amount value={shekels.format(result.monthlyValue)} /></dd></div>
          <div><dt>ערך הזמן בשנה</dt><dd><Amount value={annual} /></dd></div>
          <div><dt>ימי עבודה שמתפנים בשנה</dt><dd>{number.format(result.yearlyDays)}</dd></div>
          {showRoi && <>
            <div><dt>ערך חודשי בניכוי עלות</dt><dd><Amount value={shekels.format(result.netMonthly)} /></dd></div>
            <div><dt>החזר השקעה משוער</dt><dd>{result.payback === null ? "אין החזר בתרחיש" : result.payback === 0 ? "מיידי" :
              result.payback < 0.1 ? "פחות מעשירית חודש" : number.format(result.payback) + " חודשים"}</dd></div>
            <div><dt>תועלת נטו בשנה הראשונה</dt><dd><Amount value={shekels.format(result.firstYearNet)} /></dd></div>
          </>}
        </dl>
        <p className="calc-note">{disclaimer} ערך הזמן עשוי להיות שונה מחיסכון כספי בפועל. החישוב מבוסס על 52 שבועות בשנה ו־8 שעות ביום עבודה.</p>
        <output className="sr-only" aria-live="polite">{hours} שעות מתפנות בחודש, בשווי שנתי משוער של {annual}.</output>
        <Share text={"בנק הזמן: " + hours + " שעות בחודש, ערך זמן שנתי משוער " + annual + ". " + disclaimer} />
      </div>
    </section>
  );
}

export function RevenueCalculator() {
  const calc = useCalculator(revenueFields);
  const result = calculateRevenue(calc.values);
  const monthly = shekels.format(result.monthly);
  const annual = shekels.format(result.yearly);
  const filled = Math.round(calc.values.recovery / 10);
  return (
    <section id="revenue" className="calculator calculator-revenue" aria-labelledby="revenue-title">
      <div className="calc-input">
        <h2 id="revenue-title">כסף בין הכיסאות</h2>
        <p>מה יכול לקרות כשיותר פניות מקבלות מענה?</p>
        <div className="number-fields">
          {revenueFields.map(({ key }) => <div key={key}>{calc.field(key)}</div>)}
        </div>
        <button className="small-action reset-calc" type="button" onClick={calc.reset}><RotateCcw size={16} aria-hidden /> איפוס לערכי ההמחשה</button>
      </div>
      <div className="calc-result revenue-result">
        <div className="calc-main"><div><span>פוטנציאל הכנסה חודשית נוספת</span><strong><Amount value={monthly} /></strong></div></div>
        <div className="coin-stream" aria-hidden="true">
          <svg viewBox="0 0 470 126" preserveAspectRatio="none" fill="none">
            <path d="M1 105C73 111 112 20 194 34C276 48 296 98 367 71C410 55 430 17 469 21" />
            <path d="M1 118C85 123 129 38 202 47C276 59 298 111 369 82C414 64 438 30 469 32" />
          </svg>
          <div>{Array.from({ length: 10 }, (_, i) => <span key={i}
            style={{ "--rise": [-5, -14, -23, -15, -2, 8, 7, -5, -18, -25][i] + "px" } as React.CSSProperties}
            data-filled={result.missed > 0 && i < filled} />)}</div>
        </div>
        <dl className="result-list">
          <div><dt>פניות חודשיות שלא מטופלות</dt><dd>{number.format(result.missed)}</dd></div>
          <div><dt>פניות שחוזרות לטיפול בחודש</dt><dd>{number.format(result.recovered)}</dd></div>
          <div><dt>פוטנציאל הכנסה שנתי נוסף</dt><dd><Amount value={annual} /></dd></div>
        </dl>
        <p className="calc-note">{disclaimer} הסכומים משקפים הכנסה אפשרית לפני הוצאות, על סמך שיעורי הטיפול והסגירה שהוזנו.</p>
        <output className="sr-only" aria-live="polite">פוטנציאל הכנסה נוספת של {monthly} בחודש.</output>
        <Share text={"כסף בין הכיסאות: פוטנציאל הכנסה משוער של " + monthly + " בחודש ו־" + annual + " בשנה. " + disclaimer} />
      </div>
    </section>
  );
}

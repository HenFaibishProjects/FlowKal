"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Clock3, Coins, RotateCcw } from "lucide-react";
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
  return (
    <div className="number-field">
      <label htmlFor={id}>{field.label}</label>
      <input type="number" dir="ltr" id={id} min={0} max={field.max} step={field.step} value={raw}
        onChange={(event) => set(event.target.value)}
        onBlur={(event) => {
          const value = bounded(event.target.valueAsNumber, field.max);
          set(String(Math.round(value / field.step) * field.step));
        }} />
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
    <section id="time" className="calculator" aria-labelledby="time-title">
      <div className="calc-input">
        <div className="calc-title"><Clock3 aria-hidden /><h2 id="time-title">בנק הזמן</h2></div>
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
          <div className="clock-art" aria-hidden="true"><div style={{ "--slice": savedPercent + "%" } as React.CSSProperties} /></div>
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
    <section id="revenue" className="calculator" aria-labelledby="revenue-title">
      <div className="calc-input">
        <div className="calc-title"><Coins aria-hidden /><h2 id="revenue-title">כסף בין הכיסאות</h2></div>
        <p>מה יכול לקרות כשיותר פניות מקבלות מענה?</p>
        <div className="number-fields">
          {revenueFields.map(({ key }) => <div key={key}>{calc.field(key)}</div>)}
        </div>
        <button className="small-action reset-calc" type="button" onClick={calc.reset}><RotateCcw size={16} aria-hidden /> איפוס לערכי ההמחשה</button>
      </div>
      <div className="calc-result revenue-result">
        <div className="calc-main"><div><span>פוטנציאל הכנסה חודשית נוספת</span><strong><Amount value={monthly} /></strong></div></div>
        <div className="coin-stream" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <span key={i} data-filled={result.missed > 0 && i < filled} />)}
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

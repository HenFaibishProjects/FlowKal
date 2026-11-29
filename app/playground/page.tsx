import { ArrowDownLeft } from "lucide-react";
import { TimeCalculator, RevenueCalculator } from "../../components/calculators";
import { Closing } from "../../components/layout";
import { Simulation } from "../../components/simulation";
import { pageMeta } from "../../lib/seo";

export const metadata = pageMeta("מגרש המשחקים", "סימולציית פניות ושני מחשבונים להמחשת הזמן וההכנסה שעשויים להתפנות בעסק.", "/playground");

export default function Playground() {
  return (
    <>
      <div className="shell content-page playground">
        <div className="page-intro"><p className="eyebrow"><i /> התנסות</p><h1>מגרש המשחקים</h1>
          <p>טפלו בפניות בסימולציה, בדקו כמה זמן אפשר לפנות, וחשבו מה קורה כשיותר פניות מקבלות מענה.</p>
        </div>
        <nav className="tool-nav" aria-label="הכלים במגרש המשחקים">
          {[["simulation", "מהבלגן לזרימה"], ["time", "בנק הזמן"], ["revenue", "כסף בין הכיסאות"]].map(([id, label]) => <a key={id} href={"#" + id}>{label} <ArrowDownLeft size={17} aria-hidden /></a>)}
        </nav>
        <section id="simulation" className="playground-sim"><h2>מהבלגן לזרימה</h2><Simulation /></section>
        <TimeCalculator />
        <RevenueCalculator />
      </div>
      <Closing />
    </>
  );
}

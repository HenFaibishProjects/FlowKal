import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing } from "../../components/layout";
import { faq, industries, services } from "../../content/site";
import { pageMeta } from "../../lib/seo";

const details = {
  solutions: { title: "פתרונות לפי ענף", description: "דוגמאות לתהליכים עסקיים בחנויות, מרפאות, נדל״ן, מסעדות, משרדים ועסקי שירות." },
  faq: { title: "שאלות נפוצות", description: "תשובות על אוטומציה עסקית, מערכות קיימות, הצעות מחיר וליווי לאחר המסירה." },
};

const pageNames = [...services.map(({ slug }) => slug), "solutions", "faq"];
type Props = { params: Promise<{ page: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return pageNames.map((page) => ({ page }));
}

export async function generateMetadata({ params }: Props) {
  const { page } = await params;
  const info = services.find(({ slug }) => slug === page) ??
    (page === "solutions" ? details.solutions : page === "faq" ? details.faq : undefined);
  if (!info) notFound();
  return pageMeta(info.title, info.description, "/" + page);
}

function FlowSteps({ steps }: { steps: readonly string[] }) {
  return <ol className="flow-steps">{steps.map((step, index) => <li key={step}><span>{step}</span>{index < steps.length - 1 && <ArrowLeft size={17} aria-hidden />}</li>)}</ol>;
}

export default async function Page({ params }: Props) {
  const { page } = await params;
  const service = services.find(({ slug }) => slug === page);
  if (!service && page !== "solutions" && page !== "faq") notFound();

  return (
    <>
      <div className="shell content-page">
        {service && <>
          <div className="page-intro">
            <p className="eyebrow"><i /> שירותי הסטודיו</p>
            <h1>{service.title}</h1>
            <p className="page-lead">{service.tagline}</p>
            <p>{service.description}</p>
          </div>
          <div className="topic-grid">
            {service.topics.map(([topic, description], index) => <article key={topic} id={page === "automation" && index === 1 ? "crm" : undefined}>
              <h2>{topic}</h2><p>{description}</p>
            </article>)}
          </div>
          <section className="flow-example">
            <p className="eyebrow"><i /> תהליך להמחשה</p><h2>ככה זה נראה בפועל</h2><FlowSteps steps={service.example} />
            <Link href="/playground#simulation" className="text-link">לסימולציה במגרש המשחקים <ArrowLeft size={17} aria-hidden /></Link>
          </section>
        </>}

        {page === "solutions" && <>
          <div className="page-intro"><p className="eyebrow"><i /> פתרונות לפי ענף</p><h1>לכל עסק יש דרך לזרום.</h1>
            <p>שישה תהליכים להמחשה, מהפנייה הראשונה ועד לעדכון הבא.</p>
          </div>
          <nav className="industry-links" aria-label="בחירה לפי סוג עסק">{industries.map(({ id, name }) => <a key={id} href={"#" + id}>{name}</a>)}</nav>
          <div className="industry-examples">
            {industries.map((item) => <section className="flow-example" key={item.id} id={item.id}>
              <p className="eyebrow"><i /> {item.name} · המחשה</p><h2>{item.need}</h2><FlowSteps steps={item.flow} />
              {"note" in item && <p>{item.note}</p>}
            </section>)}
          </div>
        </>}

        {page === "faq" && <>
          <div className="page-intro"><p className="eyebrow"><i /> לפני שמתחילים</p><h1>שאלות נפוצות</h1>
            <p>מה מתאים לאוטומציה, איך מתכננים את הפרויקט ומה קורה אחרי המסירה.</p>
          </div>
          <div className="faq-list">{faq.map(([question, answer]) => <details key={question}>
            <summary>{question}<Plus size={23} aria-hidden /></summary><p>{answer}</p>
          </details>)}</div>
        </>}
      </div>
      <Closing />
    </>
  );
}

"use client";

import { ArrowLeft, Check, Info } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { contactFields, type ContactErrors, validateLead } from "../lib/validation";

import { useContactDraft } from "./contact-draft";

const offline = "הטופס עדיין אינו מחובר לקבלת פניות.";
const failed = "לא הצלחנו לשלוח את הפנייה כרגע. אפשר לנסות שוב.";
const success = "הפנייה התקבלה. נחזור אליכם בהקדם.";

export function ContactForm({ connected }: { connected: boolean }) {
  const [mode, setMode] = useState<"short" | "quote">("short");
  const { summary, setSummary } = useContactDraft();
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (sending) return;
    const field = Object.keys(errors).find((key) => key !== "website");
    if (field) formRef.current?.querySelector<HTMLElement>("#lead-" + field)?.focus();
  }, [errors, sending]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const input = { ...fields, mode, summary, consent: fields.consent === "on" };
    const validated = validateLead(input);
    setStatus("");
    if (!validated.lead) {
      setErrors(validated.errors);
      setStatus("יש לתקן את השדות המסומנים.");
      return;
    }

    setErrors({});
    if (!connected) {
      setStatus(offline);
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
      });
      const { code, errors: returnedErrors } = await response.json();
      if (response.ok && code === "accepted") {
        setAccepted(true);
        setSummary("");
        form.reset();
        setStatus(success);
      } else if (response.status === 422 && returnedErrors) {
        setErrors(returnedErrors);
        setStatus("יש לתקן את השדות המסומנים.");
      } else if (response.status === 429) {
        setStatus("בוצעו כמה ניסיונות שליחה. אפשר לנסות שוב בעוד כמה דקות.");
      } else {
        setStatus(code === "unconfigured" ? offline : failed);
      }
    } catch {
      setStatus(failed);
    } finally {
      setSending(false);
    }
  }

  function attributes(name: keyof ContactErrors) {
    return {
      id: "lead-" + name, name, "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? "err-" + name : undefined,
    };
  }

  function error(name: keyof ContactErrors) {
    return errors[name] && <span className="field-error" id={"err-" + name}>{errors[name]}</span>;
  }

  return (
    <form className="contact-form" ref={formRef} onSubmit={submit} noValidate>
      {!connected && <p className="preview-note"><Info size={19} aria-hidden /> תצוגה מקדימה. {offline}</p>}
      <fieldset disabled={sending || accepted}>
        <legend>איך נוכל לעזור?</legend>
        <div className="contact-modes">
          <label><input type="radio" name="mode" checked={mode === "short"} onChange={() => setMode("short")} /> פנייה קצרה</label>
          <label><input type="radio" name="mode" checked={mode === "quote"} onChange={() => setMode("quote")} /> בקשת הצעת מחיר</label>
        </div>
        <div className="form-grid">
          <label>שם מלא<input {...attributes("name")} autoComplete="name" required maxLength={contactFields.name} />{error("name")}</label>
          <label>טלפון או אימייל<input {...attributes("contact")} dir="ltr" required maxLength={contactFields.contact} />{error("contact")}</label>
          <label>שם העסק (אופציונלי)<input {...attributes("business")} autoComplete="organization" maxLength={contactFields.business} />{error("business")}</label>
          {mode === "quote" && <label>סוג העסק<input {...attributes("kind")} maxLength={contactFields.kind} required />{error("kind")}</label>}
          <label className="form-wide">במה נוכל לעזור?<textarea {...attributes("need")} required maxLength={contactFields.need} rows={4} />{error("need")}</label>
          <div hidden><label htmlFor="lead-website">כתובת אתר</label><input id="lead-website" name="website" autoComplete="off" tabIndex={-1} /></div>
        </div>
        {summary && <div className="summary-note"><p>{summary}</p><button className="small-action" type="button" onClick={() => setSummary("")}>הסרת הסיכום</button></div>}
        <label className="consent"><input type="checkbox" {...attributes("consent")} required /> אני מאשר/ת להשתמש בפרטים שמסרתי כדי לחזור אליי לגבי הפנייה.</label>
        {error("consent")}
        <button className="button primary" type="submit">{sending ? "שולחים…" : connected ? "שליחת בקשה" : "בדיקת פרטי הטופס"} <ArrowLeft size={18} aria-hidden /></button>
      </fieldset>
      <p className="form-status" role="status">{accepted && <Check size={19} aria-hidden />}{status}</p>
      {accepted && <button type="button" className="small-action" onClick={() => { setAccepted(false); setStatus(""); }}>פנייה חדשה</button>}
    </form>
  );
}

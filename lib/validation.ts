export const contactFields = {
  name: 100, contact: 160, business: 100, kind: 100, need: 2000, summary: 600, website: 200,
} as const;

export type FieldName = keyof typeof contactFields;
export type ContactErrors = Partial<Record<FieldName | "consent", string>>;
export type Lead = Omit<Record<FieldName, string>, "website"> & {
  mode: "short" | "quote";
  consent: true;
};

export function validateLead(input: unknown): { lead: Lead | null; errors: ContactErrors } {
  const data = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const errors: ContactErrors = {};
  const fields = Object.fromEntries(Object.entries(contactFields).map(([field, max]) => {
    const key = field as FieldName;
    const value = data[key];
    if (value === undefined) return [key, ""];
    if (typeof value !== "string" || value.length > max) {
      errors[key] = "הערך בשדה ארוך מדי או לא תקין.";
      return [key, ""];
    }
    return [key, value.trim()];
  })) as Record<FieldName, string>;

  const { name, contact, need, kind, business, summary, website } = fields;
  const mode = data.mode === "quote" ? "quote" : "short";
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const phone = /^\+?[\d ()-]+$/.test(contact) && /^\d{8,15}$/.test(contact.replace(/\D/g, ""));
  if (name.length < 2) errors.name ??= "יש להזין שם מלא.";
  if (!email && !phone) errors.contact ??= "יש להזין כתובת אימייל או מספר טלפון תקין.";
  if (need.length < 5) errors.need ??= "ספרו לנו בכמה מילים במה נוכל לעזור.";
  if (mode === "quote" && !kind) errors.kind ??= "יש לציין את סוג העסק.";
  if (data.consent !== true) errors.consent = "יש לאשר שנוכל לחזור אליכם לגבי הפנייה.";
  if (website) errors.website = "לא ניתן לשלוח את הפנייה.";
  if (Object.keys(errors).length) return { errors, lead: null };
  return { errors, lead: { name, contact, need, kind, business, summary, mode, consent: true } };
}

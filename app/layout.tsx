import type { Metadata } from "next";
import "@fontsource-variable/assistant";
import "@fontsource-variable/rubik";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "./studio.css";
import "./playground.css";
import "./signature.css";
import { ContactDraft } from "../components/contact-draft";
import { Footer, Header } from "../components/layout";
import { indexable, siteOrigin } from "../lib/config";

export const metadata: Metadata = {
  title: { default: "FlowKal | סטודיו לאוטומציה עסקית", template: "%s | FlowKal" },
  metadataBase: siteOrigin ? new URL(siteOrigin) : undefined,
  robots: { index: indexable, follow: indexable },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <a className="skip-link" href="#main-content">דילוג לתוכן</a>
        <Header />
        <ContactDraft><main id="main-content" tabIndex={-1}>{children}</main></ContactDraft>
        <Footer />
      </body>
    </html>
  );
}

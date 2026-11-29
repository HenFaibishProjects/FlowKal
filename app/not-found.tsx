import Link from "next/link";

export default function NotFound() {
  return <section className="shell page-intro"><h1>העמוד הזה לא נמצא.</h1><Link href="/" className="button primary">חזרה לדף הבית</Link></section>;
}

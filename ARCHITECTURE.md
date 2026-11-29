# FlowKal | ארכיטקטורה

## בחירות לגרסה 1
Next.js App Router, React, TypeScript strict, Tailwind + CSS מותאם אישית. גרסאות יציבות ותואמות לפי תיעוד בזמן התקנה; lockfile. GSAP או Motion לפי צורך (לא שניהם לכל אנימציה), React Three Fiber/Three.js רק אם מוסיף ערך עם fallback. Lucide לאייקונים. Vercel יעד פריסה, ללא פריסה בפועל ללא אישור. Node LTS תואם. אין חובה לשרת עצמאי או DB.
 
## מבנה מוצע
app/ routes ו-layout; components/brand, layout, sections, playground, forms; lib/calculators, simulation, validation, config; content/ נתונים בעברית; public/brand; tests/. רכיבי שרת כברירת מחדל, client boundaries רק לאינטראקציות. נוסחאות ו-state machine טהורים, מופרדים מהתצוגה. תוכן מופרד מהקומפוננטות. תיעוד README להתקנה והרצה.

## טפסים
Route handler או פונקציה serverless, POST בלבד, validation בצד שרת, הגבלת גודל, rate limit מתאים לסביבה מבוזרת או ספק מנוהל, honeypot ו/או challenge לפי צורך. סודות server-only. העברה ל-Make/n8n באמצעות webhook מוגדר ב-env עם timeout, טיפול בכשל, ללא לוגים רגישים; אין להחזיר הצלחה אם ספק לא אישר. אם לא מוגדר, 503 ברור ו-UI תצוגה מקדימה; אין fake submissions. WhatsApp configurable (E.164), מוסתר כשלא מוגדר. .env.example ללא ערכים אמיתיים. אין פרטי לקוחות בבדיקות. לא לבצע חיבור חיצוני אמיתי ללא אישור. לשקול אחסון עמיד ואידמפוטנטיות כשמחברים פניות בפועל.

## SEO ונגישות
HTML עברי סמנטי, metadata ייחודי, Open Graph, sitemap/robots בהתאם לדומיין מאומת; אין canonical דומיין מומצא. Preview noindex. Structured data רק לעובדות מאומתות. התאמה למקלדת, reduced motion, ניגודיות, שגיאות טופס נגישות, aria-live מדוד. יעד WCAG 2.2 AA, לא לטעון תאימות לפני ביקורת. Core Web Vitals כיעדים, לא תוצאות מובטחות: LCP <=2.5s, INP <=200ms, CLS <=0.1 במדידה מתאימה. lazy loading לאפקטים מחוץ למסך, הגבלת DPR ו-pause animations. תוכן חיוני עובד ללא WebGL.

## בדיקות
Unit tests (Vitest או תשתית שקולה): נוסחאות, אפס/קלט בלתי תקין, גבולות, החזר השקעה לא חיובי; state machine פניות, איפוס, ללא ספירה כפולה; validation. Playwright: ניווט, מובייל, RTL, סימולציה, מחשבונים, טפסים עם mock מקומי, reduced motion. lint, typecheck, test, build. לבדוק screenshots ולא רק lint. לא להפעיל CI/פריסה עם סודות ללא אישור.

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowLeft, ArrowUpLeft, CalendarDays, Check, CirclePause, FileText, LockKeyhole,
  MessageCircle, Network, Play, RotateCcw, ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { employeeScenarios } from "../content/digital-employee";

const icons = {
  message: MessageCircle,
  calendar: CalendarDays,
  document: FileText,
  systems: Network,
  review: ShieldCheck,
  done: Check,
};
const beatDuration = 880;
const storyPath = "M800 29C732 29 704 11 675 11S590 29 534 29S451 45 410 45S321 29 267 29S166 13 132 13S59 29 0 29";

type Steps = (typeof employeeScenarios)[number]["steps"];
type Playback = { phase: "ready" | "playing" | "approval" | "done"; index: number };

function visit(steps: Steps, index: number, reduced: boolean): Playback {
  const gate = steps.findIndex((step, position) => position >= index && step.kind === "review");
  const last = steps.length - 1;
  const destination = reduced ? (gate === -1 ? last : gate) : index;

  if (steps[destination].kind === "review") return { phase: "approval", index: destination };
  if (destination === last) return { phase: "done", index: destination };
  return { phase: "playing", index: destination };
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function EmployeeRibbon() {
  return (
    <svg className="employee-portrait" viewBox="0 0 390 245" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="employee-silk" x1="19" y1="188" x2="340" y2="65" gradientUnits="userSpaceOnUse">
          <stop stopColor="#59988b" /><stop offset=".29" stopColor="#c4debb" />
          <stop offset=".46" stopColor="#7fb5a8" /><stop offset=".66" stopColor="#647a9e" />
          <stop offset=".84" stopColor="#9c7db4" /><stop offset="1" stopColor="#d9b7cf" />
        </linearGradient>
        <linearGradient id="employee-fold" x1="66" y1="174" x2="253" y2="137" gradientUnits="userSpaceOnUse">
          <stop stopColor="#609f94" /><stop offset=".52" stopColor="#326561" /><stop offset="1" stopColor="#6f739a" />
        </linearGradient>
        <radialGradient id="employee-bloom">
          <stop stopColor="#f7e1bd" stopOpacity=".83" /><stop offset="1" stopColor="#f7e1bd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="209" cy="130" rx="175" ry="105" fill="url(#employee-bloom)" />
      <g stroke="#7c637d" strokeOpacity=".33">
        <ellipse cx="200" cy="125" rx="160" ry="77" transform="rotate(-14 200 125)" />
        <ellipse cx="200" cy="125" rx="130" ry="59" transform="rotate(-14 200 125)" strokeDasharray="1.5 4" />
        <path d="M45 172C137 196 161 75 256 56C295 47 328 54 363 66" />
      </g>
      <path d="M27 181C110 70 147 89 181 114C219 143 235 157 271 127C253 173 216 184 173 155C124 122 96 130 27 181Z" fill="url(#employee-fold)" />
      <path d="M27 181C101 109 139 110 179 139C219 168 244 124 275 80C302 43 332 40 365 69C331 62 315 74 292 112C252 179 216 205 172 169C124 128 98 131 27 181Z" fill="url(#employee-silk)" />
      <path d="M27 181C101 109 139 110 179 139C219 168 244 124 275 80C302 43 332 40 365 69" stroke="#fff0d6" strokeOpacity=".8" />
      <path d="M62 84v19m-9-9h18M306 168v16m-8-8h16" stroke="#80627f" strokeWidth="1.1" />
      <circle cx="114" cy="64" r="2.3" fill="#98718c" /><circle cx="292" cy="198" r="2.7" fill="#638a77" />
    </svg>
  );
}

export function DigitalEmployee() {
  const [selection, setSelection] = useState(0);
  const [playback, setPlayback] = useState<Playback>({ phase: "ready", index: 0 });
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const steps = employeeScenarios[selection].steps;
  const hasReview = steps.some((step) => step.kind === "review");
  const { phase, index } = playback;

  useEffect(() => {
    if (playback.phase !== "playing") return;
    const timer = window.setTimeout(() => setPlayback(visit(steps, playback.index + 1, reducedMotion())), beatDuration);
    return () => window.clearTimeout(timer);
  }, [steps, playback]);

  function select(next: number) {
    setSelection(next);
    setPlayback(visit(employeeScenarios[next].steps, 0, reducedMotion()));
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const last = employeeScenarios.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowLeft":
        next = selection === last ? 0 : selection + 1;
        break;
      case "ArrowUp":
      case "ArrowRight":
        next = selection === 0 ? last : selection - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  }

  const status = phase === "ready" ? "מוכנה להפעלה" : phase === "approval" ?
    "ההדגמה ממתינה לאישור אנושי" : phase === "done" ? "ההדגמה הושלמה" : "ההדגמה מתקדמת";

  return (
    <section className="section employee-section" id="digital-employee" aria-labelledby="employee-heading">
      <div className="shell">
        <div className="employee-intro">
          <div>
            <p className="eyebrow"><i /> העובד הדיגיטלי של FlowKal</p>
            <h2 id="employee-heading"><span>עובד חדש בעסק.</span>{" "}<span>רק בלי עוד שולחן במשרד.</span></h2>
            <p className="employee-tagline">מכיר את העסק. מחובר למערכות. מוכן לעבוד.</p>
            <p className="employee-description">סוכן בינה מלאכותית שעובד לפי הנהלים שלכם ופועל במערכות ובהרשאות שתגדירו לו. כשהחלטה דורשת אישור, הוא מעביר אותה לצוות.</p>
          </div>
          <EmployeeRibbon />
        </div>

        <div className="employee-showcase">
          <div className="employee-selector" role="tablist" aria-label="הדגמות של העובד הדיגיטלי" aria-orientation="vertical">
            {employeeScenarios.map((scenario, i) => {
              const Icon = icons[scenario.steps[0].kind];
              return (
                <button type="button" role="tab" aria-selected={selection === i} tabIndex={selection === i ? 0 : -1}
                  id={"employee-tab-" + scenario.id} aria-controls={"employee-panel-" + scenario.id}
                  key={scenario.id} ref={(element) => { tabs.current[i] = element; }}
                  onClick={() => select(i)} onKeyDown={navigate}>
                  <Icon size={17} strokeWidth={1.65} aria-hidden="true" />
                  <span>{scenario.title}</span>
                  <ArrowUpLeft className="employee-tab-arrow" size={16} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {employeeScenarios.map((scenario, i) => (
            <div className="employee-stage" role="tabpanel" key={scenario.id} id={"employee-panel-" + scenario.id}
              aria-labelledby={"employee-tab-" + scenario.id} hidden={selection !== i} tabIndex={0} data-phase={phase}>
              {selection === i && <>
                <div className="employee-stage-top">
                  <p className="employee-sim-label">סימולציה בלבד <span>·</span> ללא חיבור למערכות אמיתיות</p>
                  <button type="button" className="employee-replay" onClick={() => setPlayback(visit(steps, 0, reducedMotion()))}>
                    {phase === "ready" ? <Play size={17} aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />}
                    {phase === "ready" ? "הפעלת הדגמה" : "התחלה מחדש"}
                  </button>
                </div>

                <div className="employee-story-frame">
                  <svg className="employee-channel" viewBox="0 0 800 58" preserveAspectRatio="none"
                    fill="none" aria-hidden="true" focusable="false">
                    <defs><linearGradient id="employee-channel-ink">
                      <stop stopColor="#aa83b1" /><stop offset="1" stopColor="#71a997" />
                    </linearGradient></defs>
                    <path d={storyPath} stroke="#cfbdc9" strokeWidth="3" />
                    <path className="employee-channel-active" d={storyPath} pathLength="100"
                      stroke="url(#employee-channel-ink)" strokeWidth="5" strokeLinecap="round"
                      strokeDasharray="100" strokeDashoffset={100 * (1 - index / (steps.length - 1))} />
                  </svg>
                  <ol className="employee-story">
                    {steps.map((step, position) => {
                      const active = phase !== "ready" && position === index;
                      const passed = phase !== "ready" && position < index;
                      const locked = hasReview && step.kind === "done" && phase !== "done";
                      const Icon = locked ? LockKeyhole : icons[step.kind];
                      return (
                        <li key={scenario.id + "-" + position} className="employee-step" data-kind={locked ? "pending" : step.kind}
                          data-active={active} data-passed={passed} aria-current={active ? "step" : undefined}>
                          <div className="employee-node" aria-hidden="true"><Icon size={24} strokeWidth={1.6} /></div>
                          <div className="employee-slip">
                            <p className="employee-system">{step.system}</p>
                            <h3>{locked ? "אחרי אישור הצוות" : step.title}</h3>
                            <p className="employee-detail">{locked ? "הפעולה בדוגמה תתבצע לאחר אישור." : step.detail}</p>
                            <bdi className="employee-receipt" dir="auto">{locked ? "טרם בוצע" : step.receipt}</bdi>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="employee-stage-bottom">
                  <p className="employee-status" role="status" tabIndex={-1} ref={statusRef}>
                    {phase === "approval" ? <CirclePause size={17} aria-hidden="true" /> :
                      phase === "done" ? <Check size={17} aria-hidden="true" /> : <span aria-hidden="true" />}
                    {status}
                  </p>
                  {phase === "approval" && (
                    <button type="button" className="button employee-approve" onClick={() => {
                      statusRef.current?.focus({ preventScroll: true });
                      setPlayback(visit(steps, index + 1, reducedMotion()));
                    }}>
                      אישור להמשך ההדגמה <ArrowLeft size={17} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </>}
            </div>
          ))}
        </div>

        <div className="employee-cta">
          <Link href="/contact" className="button primary">גם אני רוצה עובד דיגיטלי בעסק <ArrowLeft size={19} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useReducer, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, Check, Layers2, Camera, Globe, Mail, MessageCircle,
  Pause, Play, RotateCcw, Send, SkipForward, Sparkles,
} from "lucide-react";
import { duration, initial, simulate, snapshot, visibleLeads } from "../lib/simulation";

const channels = [
  { name: "וואטסאפ", icon: MessageCircle },
  { name: "מייל", icon: Mail },
  { name: "אתר", icon: Globe },
  { name: "אינסטגרם", icon: Camera },
] as const;

export function Simulation() {
  const [state, dispatch] = useReducer(simulate, initial);
  const running = state.phase === "manual" || state.phase === "auto";
  const automatic = state.phase === "auto" || state.phase === "complete";
  const idle = state.phase === "idle";
  const events = visibleLeads(state);
  const active = running && !state.paused;
  const latest = snapshot(state);
  const firstLead = useRef<HTMLButtonElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (state.phase === "manual") firstLead.current?.focus();
  }, [state.phase]);

  useEffect(() => {
    if (!active) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      dispatch({ type: "tick", ms: now - last });
      last = now;
    }, 100);
    return () => window.clearInterval(timer);
  }, [active, state.phase]);

  return (
    <div className="simulation" data-automatic={automatic}>
      <div className="sim-toolbar">
        <span className="sim-label"><i /> סימולציה עסקית</span>
        <span role="status">{state.paused ? "מושהה" : automatic ? "טיפול אוטומטי" : idle ? "מוכן להפעלה" : state.phase === "ready" ? "הסבב הידני הסתיים" : "טיפול ידני"}</span>
      </div>
      <div className="sim-stage">
        <div className="sim-inputs">
          <div className="channel-list" aria-label="מקורות הפניות">
            {channels.map(({ name, icon: Icon }) => <span key={name}><Icon size={17} aria-hidden />{name}</span>)}
          </div>
          <div className="sim-route" aria-hidden="true">
            <svg viewBox="0 0 180 66" fill="none">
              <defs><linearGradient id="sim-ribbon"><stop stopColor="#a4e0bb" /><stop offset=".55" stopColor="#8bbfb8" /><stop offset="1" stopColor="#b8a6e2" /></linearGradient></defs>
              <path d="M177 6C119 6 119 39 75 36S35 31 3 33" />
              <path d="M177 23C139 23 119 39 75 36S35 31 3 33" />
              <path d="M177 43C139 43 119 39 75 36S35 31 3 33" />
              <path d="M177 60C119 60 119 39 75 36S35 31 3 33" />
              {automatic && latest.handled > 0 && (
                <g key={latest.handled}>
                  <path className="route-signal" pathLength="100" d="M177 43C139 43 119 39 75 36S35 31 3 33" />
                  <circle className="route-node" cx="3" cy="33" r="2.5" />
                </g>
              )}
            </svg>
          </div>
          <div className="sim-output">
            <Layers2 size={25} strokeWidth={1.4} aria-hidden />
            <div><strong>מערכת לקוחות</strong><small>{automatic ? "קליטה, אישור קבלה, ניתוב ותזכורת" : "כל פנייה צריכה להגיע לכאן"}</small></div>
          </div>
        </div>
        {idle && <p className="sim-instructions">יש לכם 24 שניות. לחצו על פנייה כשהיא מגיעה כדי לטפל בה בזמן.</p>}
        {!!events.length && (
          <ul className="event-grid" aria-label="פניות בסימולציה">
            {events.map(({ id, channel, message, status }) => {
              const Icon = channels.find(({ name }) => name === channel)?.icon ?? Mail;
              const canHandle = state.phase === "manual" && !state.paused && status === "pending";
              return (
                <li key={id}>
                  <button type="button" ref={id === 1 ? firstLead : undefined} className="event" data-status={status} aria-disabled={!canHandle}
                    tabIndex={automatic ? -1 : undefined} onClick={() => dispatch({ type: "handle", id })}>
                    <Icon size={16} aria-hidden />
                    <span>
                      <small>{channel}</small><strong>{message}</strong>
                      <span>{status === "handled" ? (automatic ? "נקלטה והועברה לטיפול" : "טופלה") :
                        status === "missed" ? "זמן הטיפול חלף" : automatic ? "ממתינה לקליטה" : "לחצו לטיפול"}</span>
                    </span>
                    {status === "handled" && <Check size={16} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {automatic && <p className="sim-instructions">הניתוב מעביר את הפנייה לאחראי. המשך הטיפול מול הלקוח נשאר בידיו.</p>}
        {running && (
          <div className="sim-timer">
            <progress aria-label="זמן שחלף בסבב" value={state.elapsed} max={duration} />
            <bdi>{Math.ceil((duration - state.elapsed) / 1000)}</bdi> שנ׳
          </div>
        )}
      </div>
      <div className="sim-controls">
        <button className="button primary" ref={primary} type="button" aria-disabled={!idle && !running}
          onClick={() => dispatch({ type: idle ? "start" : "pause" })}>
          {active ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
          {idle ? "התחלת סימולציה" : active ? "השהיה" : state.paused ? "המשך" : "הסבב הסתיים"}
        </button>
        <button className="button sim-secondary" type="button" aria-disabled={automatic}
          onClick={() => dispatch({ type: "automate" })}><Sparkles size={18} aria-hidden /> תעשו לי סדר</button>
        {!idle && <div className="sim-utils">
          <button type="button" aria-disabled={!running} onClick={() => dispatch({ type: "skip" })}><SkipForward size={16} aria-hidden /> דילוג לסוף</button>
          <button type="button" onClick={() => { primary.current?.focus({ preventScroll: true }); dispatch({ type: "reset" }); }}><RotateCcw size={16} aria-hidden /> איפוס</button>
        </div>}
      </div>
      {(state.manual || state.phase === "complete") && (
        <div className="sim-results">
          <h3>{state.phase === "complete" ? "פתאום, הכול זורם." : "תוצאות הסבב הידני"}</h3>
          <table>
            <caption className="sr-only">תוצאות לפי סוג טיפול</caption>
            <thead><tr><th scope="col">תרחיש</th><th scope="col">פניות</th><th scope="col">נקלטו או טופלו</th><th scope="col">התפספסו</th></tr></thead>
            <tbody>
              {state.manual && <tr><th scope="row">ידני</th><td>{state.manual.received}</td><td>{state.manual.handled}</td><td>{state.manual.missed}</td></tr>}
              {state.phase === "complete" && <tr><th scope="row">אוטומטי</th><td>{latest.received}</td><td>{latest.handled}</td><td>{latest.missed}</td></tr>}
            </tbody>
          </table>
          {state.phase === "complete" && <Link href="/contact" className="text-link"><Send size={16} aria-hidden /> גם אני רוצה עסק שזורם <ArrowLeft size={16} aria-hidden /></Link>}
        </div>
      )}
    </div>
  );
}

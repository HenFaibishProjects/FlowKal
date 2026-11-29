export const duration = 24000;
const handlingWindow = 5400;
const automationDelay = 450;

export const leads = [
  { id: 1, at: 0, channel: "וואטסאפ", message: "אפשר לקבל הצעת מחיר?" },
  { id: 2, at: 2300, channel: "אתר", message: "השאירו פרטים בטופס" },
  { id: 3, at: 4200, channel: "מייל", message: "שאלה לגבי השירות" },
  { id: 4, at: 5200, channel: "אינסטגרם", message: "מתי אתם זמינים?" },
  { id: 5, at: 8300, channel: "מייל", message: "אשמח לקבוע שיחה" },
  { id: 6, at: 10500, channel: "וואטסאפ", message: "אפשר לחזור אליי היום?" },
  { id: 7, at: 13600, channel: "אתר", message: "בקשה לפרטים נוספים" },
  { id: 8, at: 16500, channel: "אינסטגרם", message: "יש לכם מקום בשבוע הבא?" },
] as const;

type Phase = "idle" | "manual" | "ready" | "auto" | "complete";
type Status = "pending" | "handled" | "missed";
export type Snapshot = { received: number; handled: number; missed: number };
export type Simulation = {
  phase: Phase;
  elapsed: number;
  paused: boolean;
  handledIds: number[];
  manual: Snapshot | null;
};

export const initial: Simulation = { phase: "idle", elapsed: 0, paused: false, handledIds: [], manual: null };

type Action =
  | { type: "start" | "reset" | "automate" | "pause" | "skip" }
  | { type: "tick"; ms: number }
  | { type: "handle"; id: number };

export function visibleLeads(state: Simulation) {
  if (state.phase === "idle") return [];
  const auto = state.phase === "auto" || state.phase === "complete";
  return leads.filter(({ at }) => at <= state.elapsed).map((lead) => {
    let status: Status = "pending";
    if (auto ? state.elapsed >= lead.at + automationDelay : state.handledIds.includes(lead.id)) {
      status = "handled";
    } else if (!auto && state.elapsed >= lead.at + handlingWindow) {
      status = "missed";
    }
    return { ...lead, status };
  });
}

export function snapshot(state: Simulation): Snapshot {
  const events = visibleLeads(state);
  return {
    received: events.length,
    handled: events.filter(({ status }) => status === "handled").length,
    missed: events.filter(({ status }) => status === "missed").length,
  };
}

function finish(state: Simulation): Simulation {
  const end = { ...state, elapsed: duration, paused: false };
  if (state.phase === "auto") return { ...end, phase: "complete" };
  return { ...end, phase: "ready", manual: snapshot(end) };
}

export function simulate(state: Simulation, action: Action): Simulation {
  const running = state.phase === "manual" || state.phase === "auto";
  switch (action.type) {
    case "start":
      return state.phase === "idle" ? { ...initial, phase: "manual" } : state;
    case "reset":
      return initial;
    case "automate":
      if (state.phase === "auto" || state.phase === "complete") return state;
      return { ...initial, manual: state.phase === "manual" ? finish(state).manual : state.manual, phase: "auto" };
    case "pause":
      return running ? { ...state, paused: !state.paused } : state;
    case "skip":
      return running ? finish(state) : state;
    case "tick": {
      if (!running || state.paused || !Number.isFinite(action.ms) || action.ms <= 0) return state;
      const elapsed = state.elapsed + action.ms;
      return elapsed >= duration ? finish(state) : { ...state, elapsed };
    }
    case "handle": {
      const pending = visibleLeads(state).some(({ id, status }) => id === action.id && status === "pending");
      if (state.phase !== "manual" || state.paused || !pending) return state;
      return { ...state, handledIds: [...state.handledIds, action.id] };
    }
  }
}

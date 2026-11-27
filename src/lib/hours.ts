import { SITE, type Hours } from "./site";

const toMin = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export function fmtTime(hhmm: string) {
  const min = toMin(hhmm) % 1440, h = Math.floor(min / 60), m = min % 60;
  return `${h % 12 === 0 ? 12 : h % 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h >= 12 ? "PM" : "AM"}`;
}
export function nowInTZ(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: SITE.timezone, hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")), minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}
export function openStatus(hours: Hours, date = new Date()) {
  const now = nowInTZ(date), today = hours[now.day];
  if (today && now.minutes >= toMin(today.open) && now.minutes < toMin(today.close)) return { open: true, until: fmtTime(today.close), opens: "", dayOffset: 0, day: now.day };
  for (let i = 0; i < 8; i++) {
    const d = (now.day + i) % 7, h = hours[d];
    if (!h || (i === 0 && now.minutes >= toMin(h.open))) continue;
    return { open: false, until: "", opens: fmtTime(h.open), dayOffset: i, day: d };
  }
  return { open: false, until: "", opens: "", dayOffset: -1, day: now.day };
}
export const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAYS_ES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const weekRows = (hours: Hours) => [1, 2, 3, 4, 5, 6, 0].map((d) => ({ d, value: hours[d] ? `${fmtTime(hours[d]!.open)} - ${fmtTime(hours[d]!.close)}` : "" }));

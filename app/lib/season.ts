import { useEffect, useState } from "react";
import { defaultSeason, seasons, type Season } from "@content/seasons";
import { istNow } from "./hours";

const inRange = (m: number, d: number, from: [number, number], to: [number, number]) => {
  const v = m * 100 + d;
  const a = from[0] * 100 + from[1];
  const b = to[0] * 100 + to[1];
  return a <= b ? v >= a && v <= b : v >= a || v <= b; // ranges may wrap the new year
};

/** The season for a date (IST). First match wins; default otherwise. */
export function seasonFor(date = new Date()): Season {
  const ist = istNow(date).date;
  const m = ist.getMonth() + 1;
  const d = ist.getDate();
  return seasons.find((s) => inRange(m, d, s.from, s.to)) ?? defaultSeason;
}

export const seasonById = (id: string) => seasons.find((s) => s.id === id) ?? defaultSeason;

/** Build-time season first (no hydration mismatch), then today's on the client. */
export function useSeason(buildId: string) {
  const [season, setSeason] = useState(() => seasonById(buildId));
  useEffect(() => setSeason(seasonFor()), []);
  return season;
}

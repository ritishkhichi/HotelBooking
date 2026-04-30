import type { Room } from './hotel.model';
import { MAX_ROOMS_PER_BOOKING } from './hotel.model';
import { totalTravelMinutesForSet } from './travel';

export type BookingResult =
  | { ok: true; rooms: Room[]; totalMinutes: number }
  | { ok: false; message: string };

function* combinations<T>(items: T[], k: number, start = 0): Generator<T[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = start; i <= items.length - k; i++) {
    const first = items[i];
    for (const rest of combinations(items, k - 1, i + 1)) {
      yield [first, ...rest];
    }
  }
}

function sortedIds(rooms: Room[]): string[] {
  return [...rooms].map((r) => r.id).sort();
}

/** Lexicographic compare of id lists (ascending). Returns negative if a wins. */
function compareIdLists(a: string[], b: string[]): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const av = a[i] ?? '';
    const bv = b[i] ?? '';
    if (av < bv) return -1;
    if (av > bv) return 1;
  }
  return 0;
}

function minFloor(rooms: Room[]): number {
  return Math.min(...rooms.map((r) => r.floor));
}

/** Lower travel wins; then lower floor; then lexicographic room ids. */
function pickBetter(
  current: { rooms: Room[]; minutes: number } | null,
  candidate: Room[],
): { rooms: Room[]; minutes: number } {
  const minutes = totalTravelMinutesForSet(candidate);
  if (!current) {
    return { rooms: candidate, minutes };
  }
  if (minutes < current.minutes) {
    return { rooms: candidate, minutes };
  }
  if (minutes > current.minutes) {
    return current;
  }
  const mfC = minFloor(candidate);
  const mfCur = minFloor(current.rooms);
  if (mfC !== mfCur) {
    return mfC < mfCur ? { rooms: candidate, minutes } : current;
  }
  const cmp = compareIdLists(sortedIds(candidate), sortedIds(current.rooms));
  if (cmp < 0) {
    return { rooms: candidate, minutes };
  }
  return current;
}

/**
 * If any floor has ≥ k free rooms, only same-floor subsets are considered.
 * Otherwise all k-subsets of available rooms.
 */
export function findOptimalBooking(rooms: Room[], requested: number): BookingResult {
  if (!Number.isInteger(requested) || requested < 1) {
    return { ok: false, message: 'Enter a whole number of rooms between 1 and 5.' };
  }
  if (requested > MAX_ROOMS_PER_BOOKING) {
    return { ok: false, message: `You can book at most ${MAX_ROOMS_PER_BOOKING} rooms at once.` };
  }

  const available = rooms.filter((r) => !r.booked);
  if (available.length < requested) {
    return { ok: false, message: 'Not enough free rooms for this booking.' };
  }

  const byFloor = new Map<number, Room[]>();
  for (const r of available) {
    const list = byFloor.get(r.floor) ?? [];
    list.push(r);
    byFloor.set(r.floor, list);
  }

  const floorsWithCapacity = [...byFloor.entries()].filter(
    ([, list]) => list.length >= requested,
  );

  let best: { rooms: Room[]; minutes: number } | null = null;

  if (floorsWithCapacity.length > 0) {
    for (const [, floorRooms] of floorsWithCapacity) {
      floorRooms.sort((a, b) => a.index - b.index);
      for (const combo of combinations(floorRooms, requested)) {
        best = pickBetter(best, combo);
      }
    }
  } else {
    const sorted = [...available].sort(
      (a, b) => a.floor - b.floor || a.index - b.index || a.id.localeCompare(b.id),
    );
    for (const combo of combinations(sorted, requested)) {
      best = pickBetter(best, combo);
    }
  }

  if (!best) {
    return { ok: false, message: 'Could not complete booking.' };
  }

  return { ok: true, rooms: best.rooms, totalMinutes: best.minutes };
}

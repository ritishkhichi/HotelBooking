import type { Room } from './hotel.model';

/**
 * Stairs/lift on the left. Same floor: corridor only. Different floors: walk to
 * shaft (index 0), change floors (2 min per floor), then along target floor.
 */
export function travelMinutesBetween(a: Room, b: Room): number {
  if (a.floor === b.floor) {
    return Math.abs(a.index - b.index);
  }
  return a.index + b.index + 2 * Math.abs(a.floor - b.floor);
}

/** Visit rooms in ascending (floor, index); sum consecutive legs. */
export function totalTravelMinutesForSet(selected: Room[]): number {
  if (selected.length <= 1) {
    return 0;
  }
  const ordered = [...selected].sort((x, y) =>
    x.floor !== y.floor ? x.floor - y.floor : x.index - y.index,
  );
  let total = 0;
  for (let i = 1; i < ordered.length; i++) {
    total += travelMinutesBetween(ordered[i - 1], ordered[i]);
  }
  return total;
}

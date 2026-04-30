import { Injectable, computed, signal } from '@angular/core';
import {
  buildHotelRooms,
  groupRoomsByFloor,
  type Room,
} from '../core/hotel.model';
import { findOptimalBooking } from '../core/booking';

export type StatusVariant = 'success' | 'error' | 'info' | null;

@Injectable({ providedIn: 'root' })
export class HotelStateService {
  readonly rooms = signal<Room[]>(buildHotelRooms());
  readonly statusMessage = signal<string | null>(null);
  readonly statusVariant = signal<StatusVariant>(null);
  readonly lastTotalMinutes = signal<number | null>(null);
  readonly lastBookedIds = signal<string[] | null>(null);

  /** Live counts for the header summary. */
  readonly occupancy = computed(() => {
    const list = this.rooms();
    const booked = list.filter((r) => r.booked).length;
    return { total: list.length, booked, available: list.length - booked };
  });

  readonly floorsLayout = computed(() => {
    const grouped = groupRoomsByFloor(this.rooms());
    const rows: { floor: number; rooms: Room[]; padEnd: number }[] = [];
    for (let f = 1; f <= 10; f++) {
      const list = grouped.get(f) ?? [];
      const padEnd = f === 10 ? 10 - list.length : 0;
      rows.push({ floor: f, rooms: list, padEnd });
    }
    return rows;
  });

  book(requested: number): void {
    this.statusMessage.set(null);
    this.statusVariant.set(null);
    this.lastTotalMinutes.set(null);
    this.lastBookedIds.set(null);

    const result = findOptimalBooking(this.rooms(), requested);
    if (!result.ok) {
      this.statusMessage.set(result.message);
      this.statusVariant.set('error');
      return;
    }

    const ids = new Set(result.rooms.map((r) => r.id));
    this.rooms.update((list) =>
      list.map((r) => (ids.has(r.id) ? { ...r, booked: true } : r)),
    );
    this.statusMessage.set(
      `Booked ${result.rooms.length} room(s). Total travel time: ${result.totalMinutes} min.`,
    );
    this.statusVariant.set('success');
    this.lastTotalMinutes.set(result.totalMinutes);
    this.lastBookedIds.set(result.rooms.map((r) => r.id).sort());
  }

  reset(): void {
    this.rooms.set(buildHotelRooms());
    this.statusMessage.set('All rooms cleared.');
    this.statusVariant.set('info');
    this.lastTotalMinutes.set(null);
    this.lastBookedIds.set(null);
  }

  /** Randomly mark ~35–55% of rooms as booked (deterministic feel per click). */
  randomize(): void {
    const fresh = buildHotelRooms();
    const ratio = 0.35 + Math.random() * 0.2;
    const shuffled = [...fresh].sort(() => Math.random() - 0.5);
    const take = Math.floor(fresh.length * ratio);
    const bookedIds = new Set(shuffled.slice(0, take).map((r) => r.id));
    this.rooms.set(
      fresh.map((r) => ({ ...r, booked: bookedIds.has(r.id) })),
    );
    this.statusMessage.set('Random occupancy applied.');
    this.statusVariant.set('info');
    this.lastTotalMinutes.set(null);
    this.lastBookedIds.set(null);
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { HotelStateService } from './services/hotel-state.service';
import { MAX_ROOMS_PER_BOOKING } from './core/hotel.model';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private readonly hotel = inject(HotelStateService);

  readonly floorsLayout = this.hotel.floorsLayout;
  readonly occupancy = this.hotel.occupancy;
  readonly statusMessage = this.hotel.statusMessage;
  readonly statusVariant = this.hotel.statusVariant;
  readonly lastBookedIds = this.hotel.lastBookedIds;
  readonly lastTotalMinutes = this.hotel.lastTotalMinutes;

  /** IDs from the most recent successful booking (for grid highlight). */
  readonly recentBookSet = computed(() => {
    const ids = this.hotel.lastBookedIds();
    return ids ? new Set(ids) : new Set<string>();
  });

  readonly roomCountInput = signal<string>('1');
  readonly maxBooking = MAX_ROOMS_PER_BOOKING;

  onInput(value: string): void {
    this.roomCountInput.set(value);
  }

  onRoomsKeydown(ev: KeyboardEvent): void {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      this.book();
    }
  }

  book(): void {
    const raw = this.roomCountInput().trim();
    const n = Number(raw);
    this.hotel.book(n);
  }

  reset(): void {
    this.hotel.reset();
  }

  randomize(): void {
    this.hotel.randomize();
  }

  /** Placeholder cells so floor 10 aligns to ten columns. */
  padSlots(count: number): number[] {
    return count > 0 ? Array.from({ length: count }, (_, i) => i) : [];
  }
}

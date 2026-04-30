import { buildHotelRooms } from './hotel.model';
import { findOptimalBooking } from './booking';

describe('findOptimalBooking', () => {
  it('prefers four contiguous rooms on one floor when all free', () => {
    const rooms = buildHotelRooms();
    const res = findOptimalBooking(rooms, 4);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.rooms.every((r) => r.floor === 1)).toBe(true);
      expect(res.rooms.map((r) => r.id).sort()).toEqual(['101', '102', '103', '104']);
    }
  });

  it('rejects more than max rooms', () => {
    const rooms = buildHotelRooms();
    const res = findOptimalBooking(rooms, 6);
    expect(res.ok).toBe(false);
  });

  it('rejects when not enough rooms', () => {
    const rooms = buildHotelRooms().map((r) => ({ ...r, booked: true }));
    const res = findOptimalBooking(rooms, 1);
    expect(res.ok).toBe(false);
  });
});

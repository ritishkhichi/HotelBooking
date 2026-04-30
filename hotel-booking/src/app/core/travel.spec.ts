import { buildHotelRooms } from './hotel.model';
import { travelMinutesBetween, totalTravelMinutesForSet } from './travel';

describe('travelMinutesBetween', () => {
  const rooms = buildHotelRooms();
  const byId = (id: string) => rooms.find((r) => r.id === id)!;

  it('same floor is horizontal steps only', () => {
    expect(travelMinutesBetween(byId('101'), byId('110'))).toBe(9);
  });

  it('aligned with lift on both floors', () => {
    expect(travelMinutesBetween(byId('101'), byId('201'))).toBe(2);
  });
});

describe('totalTravelMinutesForSet', () => {
  const rooms = buildHotelRooms();
  const pick = (...ids: string[]) => ids.map((id) => rooms.find((r) => r.id === id)!);

  it('is zero for a single room', () => {
    expect(totalTravelMinutesForSet(pick('101'))).toBe(0);
  });
});

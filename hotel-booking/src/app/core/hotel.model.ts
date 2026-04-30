export interface Room {
  id: string;
  floor: number;
  /** Distance from stairs/lift column: 0 = closest (101, 201, …). */
  index: number;
  booked: boolean;
}

export const MAX_ROOMS_PER_BOOKING = 5;
export const ROOMS_PER_FLOOR_REGULAR = 10;
export const TOP_FLOOR = 10;
export const TOP_FLOOR_ROOM_COUNT = 7;

/** Floors 1–9: ten rooms each; floor 10: seven rooms (1001–1007). Total 97. */
export function buildHotelRooms(): Room[] {
  const rooms: Room[] = [];

  for (let floor = 1; floor <= 9; floor++) {
    for (let index = 0; index < ROOMS_PER_FLOOR_REGULAR; index++) {
      rooms.push({
        id: String(floor * 100 + (index + 1)),
        floor,
        index,
        booked: false,
      });
    }
  }

  for (let index = 0; index < TOP_FLOOR_ROOM_COUNT; index++) {
    rooms.push({
      id: String(1001 + index),
      floor: TOP_FLOOR,
      index,
      booked: false,
    });
  }

  return rooms;
}

export function groupRoomsByFloor(rooms: Room[]): Map<number, Room[]> {
  const map = new Map<number, Room[]>();
  for (const room of rooms) {
    const list = map.get(room.floor) ?? [];
    list.push(room);
    map.set(room.floor, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.index - b.index);
  }
  return map;
}

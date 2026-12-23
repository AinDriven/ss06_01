import {createServer} from 'node:http';
import {db} from './db.js';

const CURRENT_USER = 'Nam';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

const mapBooking = (row) => ({
  id: row.id,
  roomId: row.room_id,
  roomName: row.room_name,
  owner: row.owner,
  title: row.title,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  status: row.status,
});

const getBookingById = (id) =>
  db
    .prepare(
      `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
       WHERE b.id = ?`,
    )
    .get(id);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
      const date = url.searchParams.get('date');
      if (date !== null) {
        if (!DATE_RE.test(date)) {
          return send(response, 400, {error: 'Ngày không hợp lệ'});
        }
        const slots = db
          .prepare(
            `SELECT id, room_id, start_time, end_time
             FROM bookings
             WHERE date = ? AND status = 'booked'
             ORDER BY start_time ASC, id ASC`,
          )
          .all(date);
        const slotsByRoom = new Map();
        for (const slot of slots) {
          if (!slotsByRoom.has(slot.room_id)) slotsByRoom.set(slot.room_id, []);
          slotsByRoom.get(slot.room_id).push({
            id: slot.id,
            startTime: slot.start_time,
            endTime: slot.end_time,
          });
        }
        return send(
          response,
          200,
          rooms.map((room) => ({...room, bookedSlots: slotsByRoom.get(room.id) ?? []})),
        );
      }
      return send(response, 200, rooms);
    }

    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const conditions = [];
      const params = [];
      const owner = url.searchParams.get('owner');
      const date = url.searchParams.get('date');
      const status = url.searchParams.get('status');

      if (owner) {
        conditions.push('b.owner = ?');
        params.push(owner);
      }
      if (date) {
        if (!DATE_RE.test(date)) {
          return send(response, 400, {error: 'Ngày không hợp lệ'});
        }
        conditions.push('b.date = ?');
        params.push(date);
      }
      if (status) {
        conditions.push('b.status = ?');
        params.push(status);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = db
        .prepare(
          `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           ${where}
           ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
        )
        .all(...params);
      return send(response, 200, rows.map(mapBooking));
    }

    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let body;
      try {
        body = await readJson(request);
      } catch {
        return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
      }
      const {roomId, owner, title, date, startTime, endTime} = body ?? {};
      const parsedRoomId = Number(roomId);
      const trimmedOwner = typeof owner === 'string' ? owner.trim() : '';
      const trimmedTitle = typeof title === 'string' ? title.trim() : '';

      if (
        !Number.isInteger(parsedRoomId) ||
        parsedRoomId <= 0 ||
        !trimmedOwner ||
        !trimmedTitle ||
        !date ||
        !DATE_RE.test(date) ||
        !startTime ||
        !TIME_RE.test(startTime) ||
        !endTime ||
        !TIME_RE.test(endTime) ||
        endTime <= startTime
      ) {
        return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
      }

      const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(parsedRoomId);
      if (!room) {
        return send(response, 404, {error: 'Không tìm thấy phòng họp'});
      }

      const clash = db
        .prepare(
          `SELECT id FROM bookings
           WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?`,
        )
        .get(parsedRoomId, date, endTime, startTime);
      if (clash) {
        return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
      }

      const result = db
        .prepare(
          `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
           VALUES (?, ?, ?, ?, ?, ?, 'booked')`,
        )
        .run(parsedRoomId, trimmedOwner, trimmedTitle, date, startTime, endTime);

      const booking = mapBooking(getBookingById(Number(result.lastInsertRowid)));
      return send(response, 201, {ok: true, booking});
    }

    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if (request.method === 'PATCH' && cancelMatch) {
      const bookingId = Number(cancelMatch[1]);
      if (!Number.isInteger(bookingId) || bookingId <= 0) {
        return send(response, 400, {error: 'Mã lịch đặt phòng không hợp lệ'});
      }
      const existing = getBookingById(bookingId);
      if (!existing) {
        return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
      }
      if (existing.owner !== CURRENT_USER) {
        return send(response, 403, {error: 'Bạn không có quyền hủy lịch này'});
      }
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      const updated = mapBooking(getBookingById(bookingId));
      return send(response, 200, {ok: true, booking: updated});
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch (error) {
    console.error(error);
    return send(response, 500, {error: 'Đã xảy ra lỗi hệ thống'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));

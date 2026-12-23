import {useEffect, useState} from 'react';
import DateField from './components/DateField.jsx';

const DEFAULT_DATE = '2026-12-14';

export default function RoomsView({initialDate = DEFAULT_DATE, onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) setError('Không thể tải danh sách phòng họp. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <DateField
          id="rooms-date-filter"
          prefix="Ngày: "
          value={selectedDate}
          onChange={setSelectedDate}
          ariaLabel="Chọn ngày xem phòng họp"
        />
      </div>

      {error && (
        <p className="feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách phòng...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots ?? [];
            return (
              <article key={room.id} className="card room-card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>
                  <div className="slot-list">
                    {slots.length === 0 ? (
                      <p className="slot-text slot-free">Còn trống cả ngày</p>
                    ) : (
                      slots.map((slot) => (
                        <p key={slot.id} className="slot-text">
                          {slot.startTime}–{slot.endTime} đã đặt
                        </p>
                      ))
                    )}
                  </div>
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onBookRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

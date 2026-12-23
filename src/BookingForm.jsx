import {useEffect, useState} from 'react';
import DateField from './components/DateField.jsx';
import {CURRENT_USER} from './utils/date.js';

const DEFAULT_FORM = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({initialRoomId = DEFAULT_FORM.roomId, initialDate = DEFAULT_FORM.date}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    ...DEFAULT_FORM,
    roomId: String(initialRoomId),
    date: initialDate,
  });
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) setStatus({type: 'error', text: 'Không thể tải danh sách phòng. Vui lòng thử lại.'});
      });
    return () => {
      active = false;
    };
  }, []);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng'});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng. Vui lòng thử lại.'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối máy chủ. Vui lòng thử lại.'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <form className="card booking-form" onSubmit={submit}>
        <div className="form-group">
          <label className="form-label" htmlFor="booking-room">Phòng</label>
          <select id="booking-room" className="form-control" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name} ({room.capacity} người)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="booking-title">Nội dung</label>
          <input
            id="booking-title"
            type="text"
            className="form-control"
            placeholder="Nhập nội dung cuộc họp"
            {...field('title')}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="booking-date">Ngày</label>
          <DateField
            id="booking-date"
            value={form.date}
            onChange={(date) => setForm((prev) => ({...prev, date}))}
            ariaLabel="Ngày đặt phòng"
            className="date-field-full"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="booking-start">Từ</label>
            <input id="booking-start" type="time" className="form-control" {...field('startTime')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="booking-end">Đến</label>
            <input id="booking-end" type="time" className="form-control" {...field('endTime')} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-submit" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>

        {status.text && (
          <p className={`form-message form-message-${status.type}`} role="status">
            {status.text}
          </p>
        )}
      </form>
    </section>
  );
}

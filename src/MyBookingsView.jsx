import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './utils/date.js';

export default function MyBookingsView({onGoToBooking}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải lịch đã đặt');
        return response.json();
      })
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch(() => {
        if (active) setError('Không thể tải danh sách lịch của bạn. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pendingCancel) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
        setCancelError('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingCancel, cancelling]);

  const openCancelDialog = (booking) => {
    setCancelError('');
    setPendingCancel(booking);
  };

  const closeCancelDialog = () => {
    if (cancelling) return;
    setPendingCancel(null);
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setCancelError('');
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch. Vui lòng thử lại.');
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === pendingCancel.id ? result.booking : item)),
      );
      setPendingCancel(null);
    } catch {
      setCancelError('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && (
        <p className="feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải lịch đã đặt...</p>
      ) : bookings.length === 0 ? (
        <div className="card empty-card">
          <p className="empty-text">Bạn chưa có lịch đặt phòng nào.</p>
          <button type="button" className="btn btn-primary" onClick={onGoToBooking}>
            Đặt phòng
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="badge-row">
                    <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => openCancelDialog(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeCancelDialog();
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
          >
            <h2 id="cancel-dialog-title" className="modal-title">Xác nhận hủy lịch</h2>
            <p className="modal-text">
              Bạn có chắc chắn muốn hủy lịch <strong>{pendingCancel.title}</strong> tại{' '}
              {pendingCancel.roomName} ({formatDateVN(pendingCancel.date)} · {pendingCancel.startTime}–
              {pendingCancel.endTime})?
            </p>
            {cancelError && (
              <p className="feedback-error modal-error" role="alert">
                {cancelError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeCancelDialog}
                disabled={cancelling}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const TABS = [
  {id: 'booking', label: 'Đặt phòng', hash: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', hash: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', hash: '#lich-cua-toi'},
];

const getTabFromHash = () => {
  const hash = window.location.hash;
  const matched = TABS.find((tab) => tab.hash === hash);
  return matched ? matched.id : 'booking';
};

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [bookingPreset, setBookingPreset] = useState({roomId: '1', date: '2026-12-16', key: 0});
  const [roomsDate, setRoomsDate] = useState('2026-12-14');

  useEffect(() => {
    const onHashChange = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (tabId) => {
    const tab = TABS.find((item) => item.id === tabId) ?? TABS[0];
    if (window.location.hash !== tab.hash) {
      window.location.hash = tab.hash;
    }
    setActiveTab(tab.id);
  };

  const handleBookRoom = (roomId, date) => {
    setRoomsDate(date);
    setBookingPreset((prev) => ({roomId: String(roomId), date, key: prev.key + 1}));
    navigate('booking');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <a
            href="#dat-phong"
            className="brand"
            onClick={(event) => {
              event.preventDefault();
              navigate('booking');
            }}
          >
            Đặt phòng họp
          </a>
          <nav className="app-nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <a
                  key={tab.id}
                  href={tab.hash}
                  className={`nav-link${isActive ? ' nav-link-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(tab.id);
                  }}
                >
                  {tab.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'booking' && (
          <BookingForm
            key={bookingPreset.key}
            initialRoomId={bookingPreset.roomId}
            initialDate={bookingPreset.date}
          />
        )}
        {activeTab === 'rooms' && (
          <RoomsView initialDate={roomsDate} onBookRoom={handleBookRoom} />
        )}
        {activeTab === 'my-bookings' && (
          <MyBookingsView onGoToBooking={() => navigate('booking')} />
        )}
      </main>
    </div>
  );
}

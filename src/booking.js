const STORAGE_KEY = 'ipl-ticket-arena-bookings';

export function readBookings() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const bookings = JSON.parse(saved);
    return Array.isArray(bookings) ? bookings : [];
  } catch (error) {
    console.error('Unable to read saved demo bookings.', error);
    return [];
  }
}

export function saveBooking(booking) {
  const bookings = readBookings();
  const updated = [booking, ...bookings];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function removeBooking(id) {
  const updated = readBookings().filter((booking) => booking.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

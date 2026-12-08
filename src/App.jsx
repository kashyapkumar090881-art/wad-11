import { useMemo, useState } from 'react';
import {
  ArrowDown, ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Grid2X2,
  List, MapPin, Menu, Minus, Plus, ShieldCheck, Sparkles, Ticket, X,
} from 'lucide-react';
import { matches, teams, ticketCategories } from './data.js';
import { readBookings, removeBooking, saveBooking } from './booking.js';
import { useToast } from './useToast.js';

function TeamMark({ team, size = 'normal' }) {
  return (
    <span className={`team-mark team-mark--${team.code.toLowerCase()} ${size === 'small' ? 'team-mark--small' : ''}`} aria-label={team.name}>
      <span>{team.code}</span>
    </span>
  );
}

function Header({ active, onBook, mobileOpen, setMobileOpen }) {
  const links = [
    ['Home', '#home'], ['Matches', '#matches'], ['Teams', '#teams'],
    ['Book Tickets', '#matches'], ['My Bookings', '#bookings'], ['Guidelines', '#guidelines'],
  ];
  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="IPL Ticket Arena home">
        <span className="brand-mark"><img src="/images/arena-mark.svg" alt="" /></span>
        <span className="brand-copy"><strong>TATA IPL</strong><small>TICKET ARENA</small></span>
      </a>
      <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">
        {mobileOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav className={mobileOpen ? 'main-nav main-nav--open' : 'main-nav'} aria-label="Main navigation">
        {links.map(([label, href]) => (
          <a key={label} href={href} className={active === label ? 'nav-link nav-link--active' : 'nav-link'} onClick={() => setMobileOpen(false)}>{label}</a>
        ))}
        <button className="nav-cta" onClick={() => { onBook(); setMobileOpen(false); }}>Find your seat <ArrowRight size={15} /></button>
      </nav>
    </header>
  );
}

function MatchCard({ match, onBook, layout }) {
  const home = teams.find((team) => team.code === match.home);
  const away = teams.find((team) => team.code === match.away);
  return (
    <article className={`match-card ${layout === 'list' ? 'match-card--list' : ''}`}>
      <div className="match-card-top">
        <span className="match-code">{match.code}</span>
        <span className="status-pill"><span />{match.status}</span>
      </div>
      <div className="match-teams">
        <div className="match-team">
          <TeamMark team={home} />
          <div className="team-label"><strong>{home.name}</strong><span>{home.code}</span></div>
        </div>
        <span className="versus">VS</span>
        <div className="match-team match-team--away">
          <TeamMark team={away} />
          <div className="team-label"><strong>{away.name}</strong><span>{away.code}</span></div>
        </div>
      </div>
      <div className="match-meta">
        <div><CalendarDays size={15} /><span>{match.date}, {match.time}</span></div>
        <div><MapPin size={15} /><span>{match.venue}, {match.city}</span></div>
      </div>
      <div className="match-card-bottom">
        <span className="demo-note"><ShieldCheck size={14} /> Read-only schedule • Demo booking only</span>
        <button className="book-card-btn" onClick={() => onBook(match)}>Book Tickets <ArrowRight size={15} /></button>
      </div>
    </article>
  );
}

function BookingModal({ match, onClose, onConfirm }) {
  const [category, setCategory] = useState(ticketCategories[0].name);
  const [quantity, setQuantity] = useState(2);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  if (!match) return null;
  const selected = ticketCategories.find((item) => item.name === category);
  const home = teams.find((team) => team.code === match.home);
  const away = teams.find((team) => team.code === match.away);

  function submit(event) {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email to continue.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    onConfirm({ match, category, quantity, name: name.trim(), email: email.trim(), total: selected.price * quantity });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="modal-heading">
          <div><span className="eyebrow">YOUR MATCHDAY STARTS HERE</span><h2 id="booking-title">Book your tickets</h2></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close booking dialog"><X size={19} /></button>
        </div>
        <div className="modal-match">
          <div className="modal-match-teams"><TeamMark team={home} size="small" /><strong>{home.code}</strong><span>vs</span><strong>{away.code}</strong><TeamMark team={away} size="small" /></div>
          <div className="modal-match-info"><CalendarDays size={14} />{match.date} <span>·</span><Clock3 size={14} />{match.time}</div>
          <div className="modal-match-info"><MapPin size={14} />{match.venue}, {match.city}</div>
        </div>
        <form onSubmit={submit}>
          <fieldset className="category-options">
            <legend>Choose your experience</legend>
            {ticketCategories.map((item) => (
              <button type="button" className={`category-option ${category === item.name ? 'category-option--selected' : ''}`} key={item.name} onClick={() => setCategory(item.name)}>
                <span className="radio-dot">{category === item.name && <span />}</span>
                <span className="category-copy"><strong>{item.name}</strong><small>{item.note}</small></span>
                <strong className="category-price">₹{item.price.toLocaleString('en-IN')}<small> / seat</small></strong>
              </button>
            ))}
          </fieldset>
          <div className="quantity-row"><div><strong>Tickets</strong><small>Maximum 8 per booking</small></div>
            <div className="quantity-control"><button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease tickets"><Minus size={15} /></button><strong>{quantity}</strong><button type="button" onClick={() => setQuantity(Math.min(8, quantity + 1))} aria-label="Increase tickets"><Plus size={15} /></button></div>
          </div>
          <div className="form-fields">
            <label>Your name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aarav Sharma" autoComplete="name" /></label>
            <label>Email address<input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" type="email" autoComplete="email" /></label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="total-row"><span>Total amount <small>Demo price · no payment collected</small></span><strong>₹{(selected.price * quantity).toLocaleString('en-IN')}</strong></div>
          <button className="confirm-btn" type="submit">Confirm demo booking <ArrowRight size={17} /></button>
          <p className="fine-print"><ShieldCheck size={13} /> This is a demo booking. No real tickets or payments are processed.</p>
        </form>
      </section>
    </div>
  );
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return <div className={`toast toast--${toast.type}`} role="status"><span className="toast-icon"><Check size={15} /></span>{toast.message}<button onClick={onDismiss} aria-label="Dismiss notification"><X size={15} /></button></div>;
}

export default function App() {
  const [filter, setFilter] = useState('All teams');
  const [layout, setLayout] = useState('grid');
  const [bookingMatch, setBookingMatch] = useState(null);
  const [bookings, setBookings] = useState(readBookings);
  const [active, setActive] = useState('Home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast, showToast, dismissToast } = useToast();

  const filteredMatches = useMemo(() => matches.filter((match) => filter === 'All teams' || match.home === filter || match.away === filter), [filter]);

  function beginBooking(match = matches[0]) {
    setBookingMatch(match);
  }

  function confirmBooking(details) {
    const booking = {
      id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      ...details,
      createdAt: new Date().toISOString(),
    };
    try {
      const updated = saveBooking(booking);
      setBookings(updated);
      setBookingMatch(null);
      showToast(`You're in, ${booking.name.split(' ')[0]}! Demo booking confirmed.`);
      window.setTimeout(() => document.getElementById('bookings')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    } catch (error) {
      console.error('Unable to save demo booking.', error);
      showToast('Could not save your booking. Please check your browser storage.', 'error');
    }
  }

  function cancelBooking(id) {
    try {
      setBookings(removeBooking(id));
      showToast('Demo booking removed.');
    } catch (error) {
      console.error('Unable to remove demo booking.', error);
      showToast('Could not remove this booking. Please try again.', 'error');
    }
  }

  return (
    <>
      <Header active={active} onBook={() => beginBooking()} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main>
        <section className="hero" id="home">
          <div className="hero-glow" />
          <div className="hero-content">
            <div className="season-tag"><span className="live-dot" /> THE 2027 SEASON IS CALLING</div>
            <h1>Every match.<br /><span>Every moment.</span><br />Be there.</h1>
            <p className="hero-description">The roar of the crowd. The final over. Your seat is waiting. Find your match and make it a matchday to remember.</p>
            <div className="hero-actions"><a className="primary-btn" href="#matches">Explore matches <ArrowRight size={17} /></a><a className="text-btn" href="#guidelines">How it works <ArrowDown size={15} /></a></div>
            <div className="hero-proof"><div className="avatar-stack"><span>CS</span><span>MI</span><span>RC</span><span>+</span></div><p><strong>10 teams. One obsession.</strong><br />Your IPL starts right here.</p></div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="stadium-orbit orbit-one" /><div className="stadium-orbit orbit-two" />
            <div className="hero-ball"><span className="ball-seam" /><span className="ball-glint" /></div>
            <div className="hero-score-card"><span className="score-label">MATCHDAY ENERGY</span><div className="score-teams"><span>CSK</span><span className="score-vs">VS</span><span>MI</span></div><div className="score-footer"><span><span className="live-dot" /> SEASON OPENER</span><Sparkles size={14} /></div></div>
            <div className="floating-ticket"><Ticket size={17} /><span>YOUR SEAT<br /><strong>AWAITS</strong></span></div>
            <span className="visual-caption">CRICKET. CULTURE. CHAOS.</span>
          </div>
          <div className="hero-bottom"><span>INDIA'S BIGGEST CRICKET FESTIVAL</span><div /><span>SEASON 2027 · FIXTURES & DEMO BOOKINGS</span></div>
        </section>

        <section className="matches-section section-wrap" id="matches">
          <div className="section-heading">
            <div><span className="eyebrow">YOUR NEXT BIG NIGHT OUT</span><h2>Find your <span>fixture.</span></h2><p>Pick a match. Pick your people. The rest is history.</p></div>
            <div className="match-count"><strong>01</strong><span>—</span><strong>{String(filteredMatches.length).padStart(2, '0')}</strong><small>UPCOMING FIXTURES</small></div>
          </div>
          <div className="match-toolbar">
            <label className="team-filter"><span>Filter by team</span><span className="select-wrap"><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All teams</option>{teams.map((team) => <option key={team.code} value={team.code}>{team.name}</option>)}</select><ChevronDown size={15} /></span></label>
            <div className="view-toggle" aria-label="Match display layout"><button onClick={() => setLayout('grid')} className={layout === 'grid' ? 'view-btn view-btn--active' : 'view-btn'} aria-label="Grid view"><Grid2X2 size={16} /><span>Grid</span></button><button onClick={() => setLayout('list')} className={layout === 'list' ? 'view-btn view-btn--active' : 'view-btn'} aria-label="List view"><List size={17} /><span>List</span></button></div>
          </div>
          {filteredMatches.length ? <div className={`matches-grid ${layout === 'list' ? 'matches-grid--list' : ''}`}>{filteredMatches.map((match) => <MatchCard key={match.id} match={match} onBook={beginBooking} layout={layout} />)}</div> : <div className="empty-filter">No upcoming fixtures for this team yet.</div>}
          <p className="schedule-note"><ShieldCheck size={14} /> Read-only schedule • Demo booking only</p>
        </section>

        <section className="teams-section" id="teams">
          <div className="section-wrap">
            <div className="teams-heading"><div><span className="eyebrow">TEN CITIES. ONE TROPHY.</span><h2>The teams we <span>live for.</span></h2></div><p>Pick your side. Back your colours.<br />Then let the game do its thing.</p></div>
            <div className="teams-strip">{teams.map((team) => <button key={team.code} className="team-chip" onClick={() => { setFilter(team.code); document.getElementById('matches')?.scrollIntoView({ behavior: 'smooth' }); }}><TeamMark team={team} size="small" /><span>{team.name}</span><ArrowRight size={14} /></button>)}</div>
          </div>
        </section>

        <section className="bookings-section section-wrap" id="bookings">
          <div className="bookings-heading"><div><span className="eyebrow">YOUR MATCHDAY PLANS</span><h2>My <span>bookings.</span></h2></div><span className="booking-counter">{bookings.length} {bookings.length === 1 ? 'BOOKING' : 'BOOKINGS'}</span></div>
          {bookings.length ? <div className="bookings-grid">{bookings.map((booking) => {
            const home = teams.find((team) => team.code === booking.match.home);
            const away = teams.find((team) => team.code === booking.match.away);
            return <article className="saved-booking" key={booking.id}><div className="saved-booking-top"><span className="confirmed-pill"><Check size={12} /> DEMO CONFIRMED</span><button className="remove-booking" onClick={() => cancelBooking(booking.id)} aria-label={`Remove booking for ${booking.match.code}`}><X size={16} /></button></div><div className="saved-teams"><TeamMark team={home} size="small" /><strong>{home.code}</strong><span>vs</span><strong>{away.code}</strong><TeamMark team={away} size="small" /></div><h3>{booking.match.code}</h3><div className="saved-detail"><CalendarDays size={14} />{booking.match.date}, {booking.match.time}</div><div className="saved-detail"><MapPin size={14} />{booking.match.venue}, {booking.match.city}</div><div className="saved-booking-footer"><span>{booking.quantity} × {booking.category}</span><strong>₹{booking.total.toLocaleString('en-IN')}</strong></div></article>;
          })}</div> : <div className="empty-bookings"><div className="empty-ticket"><Ticket size={24} /></div><h3>Your next big night starts here.</h3><p>No bookings yet. Find a fixture, grab your seats, and make some memories.</p><button className="primary-btn" onClick={() => beginBooking()}>Find a match <ArrowRight size={16} /></button></div>}
        </section>

        <section className="guidelines-section" id="guidelines">
          <div className="section-wrap guidelines-inner"><div><span className="eyebrow">GOOD TO KNOW</span><h2>Matchday, <span>made simple.</span></h2><p>Here's how your demo booking works.</p></div><div className="guideline-cards"><article><span>01</span><h3>Choose your match</h3><p>Browse fixtures and pick the game you don't want to miss.</p></article><article><span>02</span><h3>Pick your seats</h3><p>Choose your ticket category, quantity, and add your details.</p></article><article><span>03</span><h3>You're all set</h3><p>Your demo booking saves on this device. No payment, no backend.</p></article></div></div>
        </section>
        <section className="closing-cta"><div className="closing-inner"><div><span className="eyebrow">THE CROWD IS WAITING</span><h2>Make some <span>noise.</span></h2></div><button className="primary-btn" onClick={() => beginBooking()}>Find your seat <ArrowRight size={17} /></button></div></section>
      </main>
      <footer className="site-footer"><a className="brand" href="#home"><span className="brand-mark"><img src="/images/arena-mark.svg" alt="" /></span><span className="brand-copy"><strong>TATA IPL</strong><small>TICKET ARENA</small></span></a><p>Built for the love of the game. <span>© 2027 IPL Ticket Arena · Demo experience</span></p><a href="#guidelines">Booking guidelines <ArrowRight size={13} /></a></footer>
      <BookingModal match={bookingMatch} onClose={() => setBookingMatch(null)} onConfirm={confirmBooking} />
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

import { useState, useEffect } from 'react';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp, deleteEvent } from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

async function fetchHomeData(user) {
  const eventList = await getEvents();
  const mine = user ? await getMyRsvps() : [];
  return {
    events: eventList,
    myIds: mine.map((event) => event.id),
  };
}

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  async function loadData() {
    try {
      const data = await fetchHomeData(user);
      setEvents(data.events);
      setMyIds(data.myIds);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchHomeData(user)
      .then((data) => {
        if (!active) return;
        setEvents(data.events);
        setMyIds(data.myIds);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function toggleRegister(id) {
    setActionError('');
    try {
      if (myIds.includes(id)) {
        await cancelRsvp(id);
      } else {
        await rsvpEvent(id);
      }
      await loadData();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function removeEvent(id) {
    const event = events.find((item) => item.id === id);
    const title = event ? `"${event.title}"` : 'this event';
    if (!window.confirm(`Delete ${title}? Its RSVPs will also be removed.`)) return;

    setActionError('');
    setDeletingId(id);
    try {
      await deleteEvent(id);
      await loadData();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function retryLoading() {
    setLoading(true);
    await loadData();
  }

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || e.category === category)
  );

  if (loading) {
    return (
      <main className='container'>
        <div className='empty-state' role='status'>
          <h2>Finding what’s happening...</h2>
          <p className='muted'>Loading the latest events from your campus.</p>
        </div>
      </main>
    );
  }
  if (error) {
    return (
      <main className='container'>
        <section className='empty-state'>
          <h2>We couldn’t load events</h2>
          <p role='alert' className='error'>Could not load events: {error}</p>
          <button className='button' onClick={retryLoading}>Try again</button>
        </section>
      </main>
    );
  }

  return (
    <main className='container home-page'>
      <section className='hero'>
        <div className='hero-content'>
          <span className='eyebrow'>A calendar with a pulse</span>
          <h1>Your next campus<br />story <span>starts here.</span></h1>
          <p className='hero-copy'>
            Find your people, try something new, and make the ordinary days count.
          </p>
          <a className='hero-button' href='#events'>
            Find your next thing <span aria-hidden='true'>↗</span>
          </a>
        </div>
        <aside className='hero-note' aria-label='Campus event spotlight'>
          <div className='hero-note-top'>
            <span className='hero-note-label'>Campus spotlight</span>
            <span className='hero-pulse' aria-hidden='true' />
          </div>
          <div className='hero-orbit' aria-hidden='true'>
            <span className='hero-orbit-dot' />
            <span className='hero-orbit-dot' />
            <span className='hero-orbit-dot' />
          </div>
          <div className='hero-note-content'>
            <span className='hero-ticket-number'>CC / YOUR CAMPUS</span>
            <h2>Make a day<br />of it.</h2>
            <p>Good things happen when you show up.</p>
          </div>
          <div className='tag-row'>
            {categories.slice(1).map((item) => (
              <span className='hero-tag' key={item}>{item}</span>
            ))}
          </div>
          <div className='hero-note-bottom'>
            <span aria-hidden='true'>+</span>
            <span>Find a reason to get together</span>
          </div>
        </aside>
      </section>

      <section className='stats'>
        <StatCard label='Total events' value={events.length} />
        <StatCard label='Showing' value={filtered.length} />
        <StatCard label='My RSVPs' value={myIds.length} />
      </section>

      <section id='events' aria-labelledby='events-heading'>
        <div className='section-heading'>
          <div>
            <span className='eyebrow'>The campus calendar</span>
            <h2 id='events-heading'>Find your next thing</h2>
            <p className='muted'>Good plans start with one event.</p>
          </div>
          <span className='event-count'>{filtered.length} {filtered.length === 1 ? 'event' : 'events'}</span>
        </div>

        <div className='controls'>
          <label className='search-wrap'>
            <svg className='search-icon' aria-hidden='true' viewBox='0 0 24 24' width='18' height='18'>
              <circle cx='10.8' cy='10.8' r='6.3' fill='none' stroke='currentColor' strokeWidth='1.8' />
              <path d='m15.5 15.5 4 4' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
            </svg>
            <input
              type='search'
              placeholder='Search events...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label='Search events'
            />
          </label>
          <div className='category-list' aria-label='Filter events by category'>
            {categories.map((item) => (
              <button
                type='button'
                key={item}
                className={item === category ? 'chip active' : 'chip'}
                aria-pressed={item === category}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {actionError && <p role='alert' className='error'>{actionError}</p>}

      {filtered.length === 0 ? (
          <div className='empty-state'>
            <h3>No events found</h3>
            <p className='muted'>Try another search or choose a different category.</p>
          </div>
      ) : (
        <section className='grid'>
          {filtered.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              isRegistered={myIds.includes(e.id)}
              onToggle={user ? toggleRegister : null}
              onEdit={user && user.role === 'admin' ? true : null}
              onDelete={user && user.role === 'admin' ? removeEvent : null}
              isDeleting={deletingId === e.id}
            />
          ))}
        </section>
      )}
      </section>
    </main>
  );
}

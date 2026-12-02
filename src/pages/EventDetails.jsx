import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEvent, deleteEvent } from '../api';
import { useAuth } from '../AuthContext';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [result, setResult] = useState({ id: null, event: null, error: '' });

  useEffect(() => {
    let active = true;
    getEvent(id)
      .then((data) => {
        if (active) setResult({ id, event: data, error: '' });
      })
      .catch((err) => {
        if (active) setResult({ id, event: null, error: err.message });
      });

    return () => {
      active = false;
    };
  }, [id]);

  const loading = result.id !== id;
  const event = result.id === id ? result.event : null;
  const error = result.id === id ? result.error : '';

  async function handleDelete() {
    if (!window.confirm(`Delete "${event.title}"? Its RSVPs will also be removed.`)) return;

    try {
      await deleteEvent(id);
      navigate('/');
    } catch (err) {
      setResult((current) => (
        current.id === id ? { ...current, error: err.message } : current
      ));
    }
  }

  if (loading) return <main className='container'><p>Loading...</p></main>;
  if (error) {
    return (
      <main className='container'>
        <p role='alert' className='error'>{error}</p>
        <Link className='details-back-link' to='/'>Back to events</Link>
      </main>
    );
  }

  const categoryClass = event.category.toLowerCase();
  const seatsLeft = event.seats - event.registered;

  return (
    <main className='container details-page'>
      <Link className='details-back-link' to='/'>
        <span aria-hidden='true'>←</span> Back to events
      </Link>
      <article className='event-detail-card'>
        <div className={`event-detail-banner event-detail-banner--${categoryClass}`}>
          <span className={`badge badge--${categoryClass}`}>{event.category}</span>
          <span className='event-detail-stamp' aria-hidden='true'>CAMPUS<br />EVENT</span>
        </div>
        <div className='event-detail-content'>
          <span className='eyebrow'>Event spotlight</span>
          <h1>{event.title}</h1>
          <p className='details-host'>Organised by <strong>{event.club}</strong></p>

          <div className='details-meta'>
            <div className='detail-pill'>
              <span>Date</span>
              <time dateTime={event.date}>{event.date}</time>
            </div>
            <div className='detail-pill'>
              <span>Capacity</span>
              <strong>{event.registered} of {event.seats} registered</strong>
            </div>
            <div className='detail-pill'>
              <span>Availability</span>
              <strong className={seatsLeft > 0 ? 'detail-available' : 'detail-sold-out'}>
                {seatsLeft > 0 ? `${seatsLeft} spots left` : 'Sold out'}
              </strong>
            </div>
          </div>

          <div className='details-actions'>
            <Link className='button button-secondary' to='/#events'>Browse more events</Link>
            {user && user.role === 'admin' && (
              <>
                <Link className='button button-edit' to={`/events/${id}/edit`}>Edit event</Link>
                <button type='button' className='button button-danger' onClick={handleDelete}>
                  Delete event
                </button>
              </>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}

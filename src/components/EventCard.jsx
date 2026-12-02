import { Link } from 'react-router-dom';

export default function EventCard({ event, isRegistered, onToggle, onEdit, onDelete, isDeleting }) {
  const seatsLeft = event.seats - event.registered;
  const categoryClass = event.category.toLowerCase();

  return (
    <article className={`event-card event-card--${categoryClass}`}>
      <div className='event-card-top'>
        <span className={`badge badge--${categoryClass}`}>{event.category}</span>
        <span className={seatsLeft > 0 ? 'seat-status' : 'seat-status sold-out'}>
          {seatsLeft > 0 ? `${seatsLeft} spots left` : 'Sold out'}
        </span>
      </div>
      <h3><Link to={`/events/${event.id}`}>{event.title}</Link></h3>
      <p className='event-club'>{event.club}</p>
      <div className='event-card-bottom'>
        <time className='event-date' dateTime={event.date}>{event.date}</time>
        <div className='event-actions'>
          <Link className='button button-small button-secondary' to={`/events/${event.id}`}>Details</Link>
          {onToggle ? (
            <button
              type='button'
              className='button button-small'
              onClick={() => onToggle(event.id)}
              disabled={seatsLeft <= 0 && !isRegistered}
            >
              {isRegistered ? 'Cancel RSVP' : 'RSVP'}
            </button>
          ) : (
            <Link className='button button-small' to='/login'>Sign in</Link>
          )}
          {onEdit && (
            <Link
              className='button button-small button-edit'
              to={`/events/${event.id}/edit`}
              aria-label={`Edit ${event.title}`}
            >
              Edit
            </Link>
          )}
          {onDelete && (
            <button
              type='button'
              className='button button-small button-danger'
              onClick={() => onDelete(event.id)}
              disabled={isDeleting}
              aria-label={`Delete ${event.title}`}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

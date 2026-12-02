import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getEvent, updateEvent } from '../api';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '' };

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState({ id: null, event: null, error: '' });
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getEvent(id)
      .then((event) => {
        if (!active) return;
        setResult({ id, event, error: '' });
        setForm({
          title: event.title,
          club: event.club,
          category: event.category,
          date: event.date,
          seats: String(event.seats),
        });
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
  const loadError = result.id === id ? result.error : '';

  function handleChange(e) {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const seats = Number(form.seats);
    if (!form.title.trim() || !form.club.trim() || !form.date || !Number.isInteger(seats) || seats <= 0) {
      setError('Complete every field and enter a whole-number seat capacity greater than zero.');
      return;
    }
    if (seats < event.registered) {
      setError(`Capacity cannot be lower than the ${event.registered} current RSVP${event.registered === 1 ? '' : 's'}.`);
      return;
    }

    setSaving(true);
    setError('');
    try {
      await updateEvent(id, {
        title: form.title.trim(),
        club: form.club.trim(),
        category: form.category,
        date: form.date,
        seats,
      });
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) {
    return <main className='container'><p role='status'>Loading event...</p></main>;
  }
  if (loadError) {
    return (
      <main className='container edit-page'>
        <p role='alert' className='error'>{loadError}</p>
        <Link className='button button-secondary' to='/'>Back to events</Link>
      </main>
    );
  }

  return (
    <main className='container edit-page'>
      <Link className='details-back-link' to={`/events/${id}`}>
        <span aria-hidden='true'>←</span> Back to event
      </Link>
      <section className='edit-intro'>
        <span className='eyebrow'>Event studio · Admin</span>
        <h1>Make a change.</h1>
        <p className='muted'>Update the details for <strong>{event.title}</strong>. Your changes appear across the campus calendar.</p>
      </section>
      <form className='form edit-form' onSubmit={handleSubmit}>
        <div className='edit-form-heading'>
          <div>
            <span className='eyebrow'>Event details</span>
            <h2>Update the listing</h2>
          </div>
          <span className='edit-form-mark' aria-hidden='true'>EDIT<br />01</span>
        </div>
        <label>
          Event title
          <input name='title' value={form.title} onChange={handleChange} required maxLength={120} />
        </label>
        <label>
          Organising club
          <input name='club' value={form.club} onChange={handleChange} required maxLength={100} />
        </label>
        <div className='edit-form-row'>
          <label>
            Category
            <select name='category' value={form.category} onChange={handleChange}>
              <option>Tech</option>
              <option>Cultural</option>
              <option>Sports</option>
            </select>
          </label>
          <label>
            Date
            <input type='date' name='date' value={form.date} onChange={handleChange} required />
          </label>
        </div>
        <label>
          Seat capacity
          <input
            type='number'
            name='seats'
            value={form.seats}
            onChange={handleChange}
            min={Math.max(1, event.registered)}
            step='1'
            required
          />
          <span className='form-hint'>{event.registered} current RSVP{event.registered === 1 ? '' : 's'}; capacity cannot be reduced below this number.</span>
        </label>
        {error && <p role='alert' className='error'>{error}</p>}
        <div className='edit-form-actions'>
          <Link className='button button-secondary' to={`/events/${id}`}>Cancel</Link>
          <button className='button' type='submit' disabled={saving}>
            {saving ? 'Saving changes...' : 'Save changes'}
          </button>
        </div>
      </form>
    </main>
  );
}

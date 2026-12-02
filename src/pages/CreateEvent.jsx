import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '' };

export default function CreateEvent() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();//no page reload 
    if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
      setError('Please fill all fields. Seats must be more than 0.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await createEvent({ ...form, seats: Number(form.seats), registered: 0 });
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className='container edit-page'>
      <section className='edit-intro'>
        <span className='eyebrow'>Event studio · Admin</span>
        <h1>Bring people together.</h1>
        <p className='muted'>Add a new gathering to the campus calendar. Give it a name, a place, and a reason to show up.</p>
      </section>
      <form className='form edit-form' onSubmit={handleSubmit}>
        <div className='edit-form-heading'>
          <div>
            <span className='eyebrow'>Create something</span>
            <h2>Start with the details</h2>
          </div>
          <span className='edit-form-mark' aria-hidden='true'>NEW<br />01</span>
        </div>
        <label>Event title
          <input name='title' value={form.title} onChange={handleChange} required maxLength={120} />
        </label>
        <label>Organising club
          <input name='club' value={form.club} onChange={handleChange} required maxLength={100} />
        </label>
        <label>Category
          <select name='category' value={form.category} onChange={handleChange}>
            <option>Tech</option>
            <option>Cultural</option>
            <option>Sports</option>
          </select>
        </label>
        <label>Date
          <input type='date' name='date' value={form.date} onChange={handleChange} required />
        </label>
        <label>Seats
          <input type='number' name='seats' value={form.seats} onChange={handleChange} min='1' step='1' required />
        </label>
        {error && <p role='alert' className='error'>{error}</p>}
        <div className='edit-form-actions'>
          <button className='button' type='submit' disabled={saving}>
            {saving ? 'Saving...' : 'Create event'}
          </button>
        </div>
      </form>
    </main>
  );
}

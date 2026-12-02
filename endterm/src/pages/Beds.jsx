import { useState } from 'react';
import { ArrowRight, Settings2, Sun, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useGarden } from '../hooks/useGarden.js';
import { deleteBed, saveBed } from '../services/gardenApi.js';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';

function Beds() {
  const { user } = useAuth();
  const { beds, plantings, loading, error, refresh } = useGarden();
  const [form, setForm] = useState({
    name: '',
    location: 'Balcony',
    light: 'Full sun',
    area: '1',
    notes: '',
  });
  const [edit, setEdit] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState('');
  const [feedback, setFeedback] = useState(null);
  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFeedback(null);
  }
  function startEdit(b) {
    setEdit(b.id);
    setForm({
      name: b.name,
      location: b.location,
      light: b.light,
      area: String(b.area),
      notes: b.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await saveBed(user.uid, { ...form, area: Number(form.area), id: edit || undefined });
      setForm({ name: '', location: 'Balcony', light: 'Full sun', area: '1', notes: '' });
      setEdit('');
      setFeedback({ type: 'success', text: edit ? 'Changes saved' : 'Bed created' });
      await refresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not save this bed.' });
    } finally {
      setBusy(false);
    }
  }
  async function remove(b) {
    if (plantings.some((x) => x.bedId === b.id && x.status !== 'Harvested')) {
      setFeedback({
        type: 'error',
        text: 'Remove or harvest active plantings from this bed first.',
      });
      return;
    }
    setDeleting(b.id);
    setFeedback(null);
    try {
      await deleteBed(user.uid, b.id);
      await refresh();
      setFeedback({ type: 'success', text: 'Bed deleted' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not delete this bed.' });
    } finally {
      setDeleting('');
    }
  }
  return (
    <>
      <PageHead
        eyebrow="MY BEDS"
        title="Room to grow"
        note="Describe your space and we’ll help you find plants that fit."
      />
      <div className="beds-layout">
        <form className="panel bed-form" onSubmit={submit}>
          <div className="eyebrow">{edit ? 'EDIT BED' : 'NEW GROWING SPACE'}</div>
          <h2>{edit ? 'Edit bed' : 'Add a bed'}</h2>
          <label>
            Name
            <input
              required
              name="name"
              value={form.name}
              onChange={change}
              placeholder="For example, Sunny balcony"
              maxLength="40"
            />
          </label>
          <div className="form-split">
            <label>
              Location
              <select name="location" value={form.location} onChange={change}>
                <option>Balcony</option>
                <option>Windowsill</option>
                <option>Garden</option>
                <option>Terrace</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              Light
              <select name="light" value={form.light} onChange={change}>
                <option>Full sun</option>
                <option>Partial shade</option>
                <option>Shade</option>
              </select>
            </label>
          </div>
          <label>
            Area (m²)
            <input
              required
              type="number"
              name="area"
              min="0.1"
              max="500"
              step="0.1"
              value={form.area}
              onChange={change}
            />
          </label>
          <label>
            Note <span className="optional">optional</span>
            <textarea
              name="notes"
              rows="3"
              value={form.notes}
              onChange={change}
              placeholder="For example, afternoon sun"
              maxLength="180"
            />
          </label>
          <button className="button button-wide" disabled={busy}>
            {busy ? 'Saving…' : edit ? 'Save changes' : 'Create a bed'} <ArrowRight size={16} />
          </button>
          {edit && (
            <button
              type="button"
              className="cancel-edit"
              onClick={() => {
                setEdit('');
                setForm({ name: '', location: 'Balcony', light: 'Full sun', area: '1', notes: '' });
              }}
            >
              Cancel
            </button>
          )}
          {feedback && (
            <p className={feedback.type === 'error' ? 'form-error' : 'form-note'}>
              {feedback.text}
            </p>
          )}
        </form>
        <section className="beds-content">
          <div className="list-heading">
            <div>
              <div className="eyebrow">MY GROWING SPACE</div>
              <h2>
                {beds.length}{' '}
                {beds.length === 1 ? 'bed' : beds.length > 1 && beds.length < 5 ? 'beds' : 'beds'}
              </h2>
            </div>
          </div>
          {error && <div className="form-error">{error}</div>}
          {loading ? (
            <Loading />
          ) : beds.length ? (
            <div className="bed-grid">
              {beds.map((b) => {
                const active = plantings.filter(
                  (p) => p.bedId === b.id && p.status !== 'Harvested',
                );
                return (
                  <article className="bed-card" key={b.id}>
                    <div className="bed-card-top">
                      <span className="bed-card-emoji">🪴</span>
                      <span className="bed-light">
                        <Sun size={13} />
                        {b.light}
                      </span>
                    </div>
                    <h3>{b.name}</h3>
                    <p>
                      {b.location} <span>·</span> {b.area} m²
                    </p>
                    {b.notes && <div className="bed-note">“{b.notes}”</div>}
                    <div className="bed-card-footer">
                      <span>
                        {active.length} active {active.length === 1 ? 'planting' : 'plantings'}
                      </span>
                      <div>
                        <button className="icon-button" title="Edit" onClick={() => startEdit(b)}>
                          <Settings2 size={16} />
                        </button>
                        <button
                          className="icon-button"
                          title="Delete"
                          disabled={deleting === b.id}
                          onClick={() => remove(b)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <span>🏡</span>
              <h3>Your growing space is waiting</h3>
              <p>Add a bed and find plants that fit its conditions.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default Beds;

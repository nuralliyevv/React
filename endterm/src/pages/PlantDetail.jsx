import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useGarden } from '../hooks/useGarden.js';
import { createPlanting, getPlant } from '../services/gardenApi.js';
import Loading from '../components/Loading.jsx';
import PlantIllustration from '../components/PlantIllustration.jsx';

function PlantDetail() {
  const { id } = useParams();
  const request = useCallback(() => getPlant(id), [id]);
  const { data: plant, loading, error } = useAsync(request, [request]);
  const { user } = useAuth();
  const { beds, refresh } = useGarden();
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bedId, setBedId] = useState('');
  async function plantIt() {
    if (!user) {
      setFeedback({ type: 'error', text: 'Log in to add this planting to your garden.' });
      return;
    }
    const bed = beds.find((x) => x.id === bedId);
    if (!bed) {
      setFeedback({ type: 'error', text: 'Create a bed first.' });
      return;
    }
    if (plant.area > bed.area) {
      setFeedback({ type: 'error', text: 'This plant needs a larger bed.' });
      return;
    }
    if (bed.light === 'Shade' && plant.light === 'Full sun') {
      setFeedback({ type: 'error', text: 'This plant needs a sunnier spot.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await createPlanting(user.uid, {
        plantId: plant.id,
        plantName: plant.name,
        plantType: plant.type,
        bedId: bed.id,
        bedName: bed.name,
        daysToHarvest: plant.daysToHarvest,
        progress: 0,
      });
      await refresh();
      setFeedback({
        type: 'success',
        text: 'Planting added! Your estimated harvest date is ready.',
      });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message || 'Could not add this planting.' });
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Loading />;
  if (error || !plant)
    return (
      <div className="empty-state">
        <h2>Plant not found</h2>
        <Link to="/plants" className="button">
          Back to the catalog
        </Link>
      </div>
    );
  return (
    <>
      <Link className="back-link" to="/plants">
        <ArrowLeft size={15} /> Browse plants
      </Link>
      <div className="detail-layout">
        <div className="detail-art">
          <PlantIllustration plant={plant} />
          <span className="plant-type">{plant.type}</span>
        </div>
        <div className="detail-copy">
          <div className="eyebrow">
            {plant.type.toUpperCase()} · {plant.season.toUpperCase()}
          </div>
          <h1>{plant.name}</h1>
          <p className="detail-description">{plant.description}</p>
          <div className="detail-stats">
            {[
              ['Days to harvest', `${plant.daysToHarvest} days`],
              ['Light', plant.light],
              ['Difficulty', plant.difficulty],
              ['Watering', plant.watering],
              ['Space needed', `${plant.area.toFixed(1)} m²`],
              ['Estimated yield', plant.yield],
              ['Planting season', plant.season],
            ].map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <div className="plant-action">
            <label>
              Where should we plant it?
              <select value={bedId} onChange={(e) => setBedId(e.target.value)}>
                <option value="">Choose a bed</option>
                {beds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} · {b.light}
                  </option>
                ))}
              </select>
            </label>
            <button className="button" onClick={plantIt} disabled={busy}>
              <Plus size={16} /> {busy ? 'Adding…' : 'Add planting'}
            </button>
          </div>
          {feedback && (
            <p className={feedback.type === 'error' ? 'form-error' : 'form-note'}>
              {feedback.text}
            </p>
          )}
          {!user && (
            <p className="muted">
              To add a planting, <Link to="/login">log in</Link>.
            </p>
          )}
        </div>
      </div>
      <div className="grow-tip">
        <span>🌿</span>
        <p>
          <b>A tip for a good start</b>
          <br />
          Before planting, check that the bed has enough space and the right amount of light.
        </p>
      </div>
    </>
  );
}

export default PlantDetail;

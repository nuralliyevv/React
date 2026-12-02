import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, Plus, Shovel, Sprout, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useGarden } from '../hooks/useGarden.js';
import { deletePlanting, updatePlanting } from '../services/gardenApi.js';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';
import PlantIllustration from '../components/PlantIllustration.jsx';

function Dashboard() {
  const { user } = useAuth();
  const { beds, plantings, loading, error, refresh } = useGarden();
  const [working, setWorking] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('All');
  const nav = useNavigate();
  const harvest = plantings.filter((x) => x.status === 'Harvested');
  const active = plantings.filter((x) => x.status !== 'Harvested');
  const due = active.filter((x) => new Date(x.harvestAt) - Date.now() < 14 * 86400000).length;
  const categories = useMemo(
    () =>
      Object.entries(
        plantings.reduce((acc, x) => {
          const key = x.status || 'Growing';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {}),
      ),
    [plantings],
  );
  const types = useMemo(
    () =>
      Object.entries(
        plantings.reduce((acc, x) => {
          const key = x.plantType || 'Other';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {}),
      ),
    [plantings],
  );
  const filtered = filter === 'All' ? plantings : plantings.filter((x) => x.status === filter);
  async function update(row) {
    setWorking(row.id);
    setActionError('');
    try {
      if (row.status === 'Harvested')
        await updatePlanting(user.uid, row.id, { status: 'Growing', progress: 0 });
      else if (row.progress < 100)
        await updatePlanting(user.uid, row.id, {
          progress: Math.min(row.progress + 25, 100),
          status: row.progress >= 75 ? 'Ready to harvest' : 'Growing',
        });
      else await updatePlanting(user.uid, row.id, { status: 'Harvested' });
      await refresh();
    } catch (operationError) {
      setActionError(operationError.message || 'Could not update this planting.');
    } finally {
      setWorking('');
    }
  }
  async function remove(row) {
    setWorking(row.id);
    setActionError('');
    try {
      await deletePlanting(user.uid, row.id);
      await refresh();
    } catch (operationError) {
      setActionError(operationError.message || 'Could not delete this planting.');
    } finally {
      setWorking('');
    }
  }
  return (
    <>
      <PageHead
        eyebrow="MY GARDEN"
        title={`Good morning, ${user?.displayName || 'gardener'}!`}
        note="Here’s what’s happening in your garden."
        action={
          <Link to="/beds" className="button">
            <Plus size={16} /> New bed
          </Link>
        }
      />
      {error && <div className="form-error">{error}</div>}
      {actionError && <div className="form-error">{actionError}</div>}
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="stats-grid">
            <button className="stat-card" onClick={() => nav('/beds')}>
              <span className="stat-icon icon-sage">
                <Shovel size={19} />
              </span>
              <span className="stat-label">My beds</span>
              <b>{beds.length}</b>
              <span className="stat-hint">
                Manage your beds <ArrowRight size={13} />
              </span>
            </button>
            <button className="stat-card" onClick={() => setFilter('Growing')}>
              <span className="stat-icon icon-peach">
                <Sprout size={19} />
              </span>
              <span className="stat-label">Growing now</span>
              <b>{active.length}</b>
              <span className="stat-hint">
                Active plantings <ArrowRight size={13} />
              </span>
            </button>
            <button className="stat-card" onClick={() => setFilter('Ready to harvest')}>
              <span className="stat-icon icon-yellow">
                <CalendarDays size={19} />
              </span>
              <span className="stat-label">Ready soon</span>
              <b>{due}</b>
              <span className="stat-hint">In the next 14 days</span>
            </button>
            <button className="stat-card" onClick={() => setFilter('Harvested')}>
              <span className="stat-icon icon-lilac">
                <Check size={19} />
              </span>
              <span className="stat-label">Harvested</span>
              <b>{harvest.length}</b>
              <span className="stat-hint">
                Harvest history <ArrowRight size={13} />
              </span>
            </button>
          </div>
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-head">
                <div>
                  <div className="eyebrow">YOUR PROGRESS</div>
                  <h2>Plantings in progress</h2>
                </div>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option>All</option>
                  <option>Growing</option>
                  <option>Ready to harvest</option>
                  <option>Harvested</option>
                </select>
              </div>
              {filtered.length ? (
                <div className="planting-list">
                  {filtered.map((row) => {
                    const percent = row.status === 'Harvested' ? 100 : row.progress || 0;
                    return (
                      <article className="planting-row" key={row.id}>
                        <span className="planting-emoji">
                          <PlantIllustration
                            plant={{ id: row.plantId, name: row.plantName, type: row.plantType }}
                          />
                        </span>
                        <div className="planting-main">
                          <div className="row-title">
                            <b>{row.plantName}</b>
                            <span
                              className={`badge ${row.status === 'Ready to harvest' ? 'badge-ready' : row.status === 'Harvested' ? 'badge-done' : ''}`}
                            >
                              {row.status}
                            </span>
                          </div>
                          <span className="row-sub">
                            {row.bedName} · harvest{' '}
                            {new Date(row.harvestAt).toLocaleDateString('en-US', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                          <div className="progress">
                            <span style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                        <div className="row-actions">
                          <button
                            className="button button-small"
                            disabled={working === row.id}
                            onClick={() => update(row)}
                          >
                            {row.status === 'Harvested'
                              ? 'Start again'
                              : row.progress >= 100
                                ? 'Harvest'
                                : 'Mark growth'}
                          </button>
                          <button
                            className="icon-button"
                            disabled={working === row.id}
                            onClick={() => remove(row)}
                            aria-label="Delete planting"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-inline">
                  <span>🌱</span>
                  <div>
                    <b>No plantings yet</b>
                    <p>Choose a plant and add it to one of your beds.</p>
                    <Link to="/plants" className="text-link">
                      Browse plants <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              )}
            </section>
            <aside className="panel side-panel">
              <div className="eyebrow">GARDEN STATUS</div>
              <h2>Your beds</h2>
              {beds.length ? (
                beds.slice(0, 4).map((bed) => (
                  <button key={bed.id} className="bed-mini" onClick={() => nav('/beds')}>
                    <span className="bed-emoji">🪴</span>
                    <span>
                      <b>{bed.name}</b>
                      <small>
                        {bed.location} · {bed.area} m²
                      </small>
                    </span>
                    <ArrowRight size={15} />
                  </button>
                ))
              ) : (
                <div className="bed-empty">
                  <span>🏡</span>
                  <p>Create your first bed to start planning plantings.</p>
                  <Link to="/beds" className="text-link">
                    Create a bed <ArrowRight size={14} />
                  </Link>
                </div>
              )}
              <div className="breakdown">
                <div className="eyebrow">BY STATUS</div>
                {categories.length ? (
                  categories.map(([name, count]) => (
                    <div className="breakdown-row" key={name}>
                      <span>
                        <i
                          className={`legend-dot ${name === 'Harvested' ? 'dot-orange' : name === 'Ready to harvest' ? 'dot-lime' : ''}`}
                        />
                        {name}
                      </span>
                      <b>{count}</b>
                    </div>
                  ))
                ) : (
                  <span className="muted">
                    Your breakdown will appear after your first planting.
                  </span>
                )}
              </div>
              <div className="breakdown">
                <div className="eyebrow">BY PLANT TYPE</div>
                {types.length ? (
                  types.map(([name, count]) => (
                    <div className="breakdown-row" key={name}>
                      <span>
                        <i className="legend-dot" />
                        {name}
                      </span>
                      <b>{count}</b>
                    </div>
                  ))
                ) : (
                  <span className="muted">
                    Your breakdown will appear after your first planting.
                  </span>
                )}
              </div>
            </aside>
          </div>
        </>
      )}
    </>
  );
}

export default Dashboard;

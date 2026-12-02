import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useGarden } from '../hooks/useGarden.js';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';
import PlantIllustration from '../components/PlantIllustration.jsx';
import { useFavorites } from '../hooks/useFavorites.js';

function Profile() {
  const { user } = useAuth();
  const { plantings } = useGarden();
  const { favorites, loading, error, remove } = useFavorites();
  return (
    <>
      <PageHead
        eyebrow="MY PROFILE"
        title={`Hello, ${user.displayName || 'gardener'}`}
        note="Your account and everything growing alongside you."
      />
      {error && <div className="form-error">{error}</div>}
      <div className="profile-grid">
        <section className="panel account-panel">
          <div className="account-avatar">{(user.displayName || 'G')[0].toUpperCase()}</div>
          <div className="eyebrow">ACCOUNT</div>
          <h2>{user.displayName || 'Gardener'}</h2>
          <p>{user.email}</p>
          <div className="account-status">
            <ShieldCheck size={15} /> Account active
          </div>
          <div className="account-numbers">
            <div>
              <b>{plantings.length}</b>
              <span>plantings</span>
            </div>
            <div>
              <b>{plantings.filter((x) => x.status === 'Harvested').length}</b>
              <span>harvested</span>
            </div>
            <div>
              <b>{favorites.length}</b>
              <span>favorites</span>
            </div>
          </div>
        </section>
        <section className="profile-content">
          <div className="panel profile-section">
            <div className="panel-head">
              <div>
                <div className="eyebrow">SAVED FOR LATER</div>
                <h2>Favorite plants</h2>
              </div>
              <Link className="text-link" to="/plants">
                Browse plants <ArrowRight size={14} />
              </Link>
            </div>
            {loading ? (
              <Loading />
            ) : favorites.length ? (
              <div className="favorite-list">
                {favorites.map((p) => (
                  <div className="favorite-row" key={p.id}>
                    <PlantIllustration plant={p} className="favorite-illustration" />
                    <div>
                      <b>{p.name}</b>
                      <small>
                        {p.type} · {p.daysToHarvest} days to harvest
                      </small>
                    </div>
                    <button
                      className="icon-button"
                      title="Remove from favorites"
                      onClick={() => remove(p.id)}
                    >
                      <Heart size={16} fill="currentColor" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-inline">
                <span>♡</span>
                <div>
                  <b>Nothing saved yet</b>
                  <p>Tap the heart on plants you want to save.</p>
                  <Link className="text-link" to="/plants">
                    Explore the catalog <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </div>
          <div className="panel profile-section">
            <div className="eyebrow">HISTORY</div>
            <h2>Recent plantings</h2>
            {plantings.length ? (
              plantings.slice(0, 5).map((p) => (
                <div className="history-row" key={p.id}>
                  <PlantIllustration
                    plant={{ id: p.plantId, name: p.plantName, type: p.plantType }}
                    className="history-illustration"
                  />
                  <div>
                    <b>{p.plantName}</b>
                    <small>
                      {p.bedName} · {new Date(p.plantedAt).toLocaleDateString('en-US')}
                    </small>
                  </div>
                  <span className="badge">{p.status}</span>
                </div>
              ))
            ) : (
              <div className="empty-inline">
                <span>🌱</span>
                <div>
                  <b>Your history will appear after your first planting</b>
                  <p>Create a bed, then choose a plant.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

export default Profile;

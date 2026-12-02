import { Link } from 'react-router-dom';
import { CloudOff } from 'lucide-react';

function Offline() {
  return (
    <div className="empty-state offline-card">
      <span>
        <CloudOff size={34} />
      </span>
      <h1>You’re offline</h1>
      <p>Saved pages are still available. New data will load when you’re back online.</p>
      <Link to="/" className="button">
        Home
      </Link>
    </div>
  );
}

export default Offline;

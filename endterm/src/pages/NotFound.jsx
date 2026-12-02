import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function NotFound() {
  return (
    <div className="not-found">
      <div>404 · GARDEN NOT FOUND</div>
      <span>🌾</span>
      <h1>
        Looks like nothing
        <br />
        <em>is growing here yet.</em>
      </h1>
      <p>That page doesn’t exist, but you can head back to your garden.</p>
      <Link className="button" to="/">
        Home <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export default NotFound;

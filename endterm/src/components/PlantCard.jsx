import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Heart, Sun } from 'lucide-react';
import PlantIllustration from './PlantIllustration.jsx';

function PlantCard({ plant, favorite, onFavorite }) {
  return (
    <article className="plant-card">
      <div className="plant-art">
        <PlantIllustration plant={plant} />
        <span className="plant-type">{plant.type}</span>
        <button
          className={favorite ? 'fav active' : 'fav'}
          onClick={() => onFavorite(plant)}
          aria-label="Add to favorites"
        >
          <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <i className="art-sun" />
      </div>
      <div className="plant-info">
        <div className="plant-sub">
          {plant.light} <span>·</span> {plant.difficulty}
        </div>
        <Link to={`/plants/${plant.id}`}>
          <h3>{plant.name}</h3>
        </Link>
        <p>{plant.description}</p>
        <div className="plant-meta">
          <span>
            <CalendarDays size={14} />
            {plant.daysToHarvest} days
          </span>
          <span>
            <Sun size={14} />
            {plant.season}
          </span>
        </div>
        <Link className="card-link" to={`/plants/${plant.id}`}>
          View details <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}

export default PlantCard;

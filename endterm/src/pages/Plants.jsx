import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Filter,
  Heart,
  Search,
  Sun,
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce.js';
import { useAsync } from '../hooks/useAsync.js';
import { useFavorites } from '../hooks/useFavorites.js';
import { listPlants } from '../services/gardenApi.js';
import PageHead from '../components/PageHead.jsx';
import PlantCard from '../components/PlantCard.jsx';

function getPaginationItems(currentPage, pageCount) {
  const visiblePages = [1, currentPage - 1, currentPage, currentPage + 1, pageCount]
    .filter((page) => page >= 1 && page <= pageCount)
    .filter((page, index, pages) => pages.indexOf(page) === index)
    .sort((a, b) => a - b);

  return visiblePages.reduce((items, page, index) => {
    if (index > 0 && page - visiblePages[index - 1] > 1) items.push('ellipsis');
    items.push(page);
    return items;
  }, []);
}

function Plants() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [search, setSearch] = useState(q);
  const debounced = useDebounce(search);
  const { favoriteIds, toggleFavorite, error: favoriteError } = useFavorites();
  const [notice, setNotice] = useState('');
  useEffect(() => {
    setSearch(q);
  }, [q]);
  useEffect(() => {
    if (debounced !== q) {
      const next = new URLSearchParams(params);
      if (debounced) next.set('q', debounced);
      else next.delete('q');
      next.set('page', '1');
      setParams(next, { replace: true });
    }
  }, [debounced]);
  const request = useCallback(
    () =>
      listPlants({
        q: params.get('q') || '',
        type: params.get('type') || '',
        light: params.get('light') || '',
        difficulty: params.get('difficulty') || '',
        season: params.get('season') || '',
        watering: params.get('watering') || '',
        sort: params.get('sort') || 'name',
        direction: params.get('direction') || 'asc',
        page: params.get('page') || 1,
        size: params.get('size') || 12,
      }),
    [params.toString()],
  );
  const { data, loading, error } = useAsync(request, [request]);
  const setFilter = useCallback(
    (key, val) => {
      const next = new URLSearchParams(params);
      if (val) next.set(key, val);
      else next.delete(key);
      if (key !== 'page') next.set('page', '1');
      setParams(next);
    },
    [params, setParams],
  );
  async function handleFavoriteToggle(plant) {
    const isFavorite = await toggleFavorite(plant);
    if (isFavorite === null) return;
    setNotice(isFavorite ? 'Added to favorites' : 'Removed from favorites');
    setTimeout(() => setNotice(''), 2200);
  }
  const filters = [
    ['type', 'All types', ['Vegetables', 'Herbs', 'Berries', 'Flowers']],
    ['light', 'Any light', ['Full sun', 'Partial shade', 'Shade']],
    ['difficulty', 'Any difficulty', ['Easy', 'Intermediate', 'Advanced']],
    ['season', 'Any season', ['Spring', 'Summer', 'Fall']],
    ['watering', 'Any watering', ['Moderate', 'Frequent', 'Occasional']],
  ];
  return (
    <>
      <PageHead
        eyebrow="PLANT CATALOG"
        title="What shall we grow?"
        note="Find plants that fit your space and schedule."
        action={
          <span className="result-count">
            <b>{data?.total ?? '—'}</b> plants
          </span>
        }
      />
      <div className="catalog-tools">
        <div className="search-box">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Try “tomato” or “herb”…"
          />
          <kbd>⌘ K</kbd>
        </div>
        <div className="filter-grid">
          {filters.map(([key, label, values]) => (
            <label className="filter-select" key={key}>
              <Filter size={13} />
              <select
                value={params.get(key) || ''}
                onChange={(e) => setFilter(key, e.target.value)}
              >
                <option value="">{label}</option>
                {values.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <ChevronDown size={13} />
            </label>
          ))}
        </div>
        <div className="sort-row">
          <span>Sort by:</span>
          <select
            value={params.get('sort') || 'name'}
            onChange={(e) => setFilter('sort', e.target.value)}
          >
            <option value="name">Name</option>
            <option value="daysToHarvest">Harvest time</option>
          </select>
          <button
            className="icon-button"
            title="Change sort direction"
            onClick={() =>
              setFilter('direction', params.get('direction') === 'desc' ? 'asc' : 'desc')
            }
          >
            <ArrowDownUp size={15} />
          </button>
          <span className="results-muted">{data ? `${data.total} results` : ''}</span>
        </div>
      </div>
      {error ? (
        <div className="empty-state">
          <h3>Could not load the plant catalog</h3>
          <p>{error}</p>
        </div>
      ) : loading ? (
        <div className="plant-grid">
          {Array.from({ length: 8 }, (_, i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      ) : data?.items.length ? (
        <div className="plant-grid">
          {data.items.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              favorite={favoriteIds.has(plant.id)}
              onFavorite={handleFavoriteToggle}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span>🌾</span>
          <h3>Nothing has sprouted yet</h3>
          <p>Try changing your search or filters.</p>
          <button className="button button-light" onClick={() => setParams({})}>
            Clear filters
          </button>
        </div>
      )}
      {favoriteError && <div className="form-error favorite-error">{favoriteError}</div>}
      {data?.pages > 1 && (
        <nav className="pagination" aria-label="Plant catalog pages">
          <button
            type="button"
            disabled={data.page <= 1}
            onClick={() => setFilter('page', String(data.page - 1))}
          >
            <ArrowLeft size={15} /> Previous
          </button>
          <div className="pagination-pages" aria-label="Choose a page">
            {getPaginationItems(data.page, data.pages).map((page, index) =>
              page === 'ellipsis' ? (
                <span className="page-ellipsis" key={`ellipsis-${index}`} aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  className={`page-number${page === data.page ? ' active' : ''}`}
                  type="button"
                  key={page}
                  aria-label={`Go to page ${page}`}
                  aria-current={page === data.page ? 'page' : undefined}
                  onClick={() => setFilter('page', String(page))}
                >
                  {page}
                </button>
              ),
            )}
          </div>
          <label className="page-jump">
            Go to
            <select
              aria-label="Go directly to page"
              value={data.page}
              onChange={(e) => setFilter('page', e.target.value)}
            >
              {Array.from({ length: data.pages }, (_, index) => index + 1).map((page) => (
                <option key={page} value={page}>
                  {page}
                </option>
              ))}
            </select>
            <span>of {data.pages}</span>
          </label>
          <label className="page-size">
            Show
            <select
              aria-label="Results per page"
              value={data.size}
              onChange={(e) => setFilter('size', e.target.value)}
            >
              <option value="12">12</option>
              <option value="24">24</option>
              <option value="48">48</option>
            </select>
            per page
          </label>
          <button
            type="button"
            disabled={data.page >= data.pages}
            onClick={() => setFilter('page', String(data.page + 1))}
          >
            Next <ArrowRight size={15} />
          </button>
        </nav>
      )}
      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}
    </>
  );
}

export default Plants;

const names = [
  'Cherry Tomato',
  'Sweet Basil',
  'Bell Pepper',
  'Balcony Cucumber',
  'Arugula',
  '18-Day Radish',
  'Peppermint',
  'Lollo Rosso Lettuce',
  'Albion Strawberry',
  'Thyme',
  'Matador Spinach',
  'Green Onion',
  'Curly Parsley',
  'Amsterdam Carrot',
  'Zucchini',
  'Rosemary',
  'Kale',
  'Sugar Snap Peas',
  'Chamomile',
  'Lavender',
];

const lights = ['Full sun', 'Partial shade', 'Shade'];
const difficulties = ['Easy', 'Intermediate', 'Advanced'];
const seasons = ['Spring', 'Summer', 'Fall'];

export const initialPlants = Array.from({ length: 120 }, (_, index) => {
  const name = names[index % names.length];
  const type = /Basil|Peppermint|Parsley|Spinach|Thyme|Rosemary|Onion/.test(name)
    ? 'Herbs'
    : name.includes('Strawberry')
      ? 'Berries'
      : /Chamomile|Lavender/.test(name)
        ? 'Flowers'
        : 'Vegetables';

  return {
    id: `plant-${index + 1}`,
    name: index < names.length ? name : `${name} · ${Math.floor(index / names.length) + 1}`,
    type,
    light: lights[index % lights.length],
    difficulty: difficulties[index % difficulties.length],
    season: seasons[index % seasons.length],
    daysToHarvest: 20 + ((index * 13) % 100),
    watering: ['Moderate', 'Frequent', 'Occasional'][index % 3],
    area: 0.15 + (index % 6) * 0.1,
    description: `${name}: a reliable choice for a home garden. Match it with the right light and check soil moisture regularly.`,
    yield: `${0.3 + (index % 8) * 0.2} kg`,
  };
});

export function searchPlants(params = {}, plants = initialPlants) {
  const {
    q = '',
    type = '',
    light = '',
    difficulty = '',
    season = '',
    watering = '',
    sort = 'name',
    direction = 'asc',
    page = 1,
    size = 12,
  } = params;

  let records = [...plants];
  const searchTerm = String(q).trim().toLowerCase();
  if (searchTerm) {
    records = records.filter((plant) =>
      `${plant.name} ${plant.type} ${plant.description}`.toLowerCase().includes(searchTerm),
    );
  }

  for (const [field, value] of Object.entries({ type, light, difficulty, season, watering })) {
    if (value) records = records.filter((plant) => plant[field] === value);
  }

  const sortField = ['name', 'daysToHarvest'].includes(sort) ? sort : 'name';
  const directionFactor = direction === 'desc' ? -1 : 1;
  records.sort((first, second) => {
    const a = first[sortField];
    const b = second[sortField];
    return (
      (typeof a === 'number' ? a - b : String(a).localeCompare(String(b), 'en')) * directionFactor
    );
  });

  const total = records.length;
  const requestedSize = Math.floor(Number(size));
  const pageSize = Number.isFinite(requestedSize) && requestedSize > 0 ? requestedSize : 12;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const requestedPage = Math.floor(Number(page));
  const currentPage = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
    pageCount,
  );
  const startIndex = (currentPage - 1) * pageSize;

  return {
    items: records.slice(startIndex, startIndex + pageSize),
    total,
    page: currentPage,
    size: pageSize,
    pages: pageCount,
  };
}

export function findPlantById(id, plants = initialPlants) {
  return plants.find((plant) => plant.id === id) ?? null;
}

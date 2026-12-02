import { findPlantById } from '../../src/data/plantCatalog.js';

export default function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const plant = findPlantById(request.query.id);
  if (!plant) return response.status(404).json({ error: 'Plant not found' });

  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return response.status(200).json(plant);
}

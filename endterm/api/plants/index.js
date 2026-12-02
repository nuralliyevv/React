import { searchPlants } from '../../src/data/plantCatalog.js';

export default function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const result = searchPlants(request.query);
  response.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return response.status(200).json(result);
}

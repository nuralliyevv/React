import { findPlantById, initialPlants, searchPlants } from '../data/plantCatalog.js';
import { readRecords, putRecord, removeRecord } from './userData.js';

const pause = (ms = 160) => new Promise((resolve) => setTimeout(resolve, ms));
const PLANT_CACHE_KEY = 'ug:plants:en-v1';

function readCachedPlants() {
  try {
    const cached = JSON.parse(localStorage.getItem(PLANT_CACHE_KEY));
    if (cached?.length) return cached;
  } catch {
    // Use the bundled catalog when the browser cache is unavailable or invalid.
  }

  localStorage.setItem(PLANT_CACHE_KEY, JSON.stringify(initialPlants));
  return initialPlants;
}

function buildQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  return query.toString();
}

export const plantSchema =
  'Plant { id, name, type, light, difficulty, season, daysToHarvest, watering, area, description, yield }';
export const bedSchema = 'Bed { id, name, location, light, area, notes, createdAt }';
export const plantingSchema =
  'Planting { id, plantId, bedId, plantName, bedName, plantedAt, harvestAt, status, progress }';

export async function listPlants(params = {}) {
  const useStaticFakeApi = import.meta.env.VITE_GITHUB_PAGES === 'true';
  if (import.meta.env.PROD && !useStaticFakeApi && navigator.onLine) {
    const query = buildQuery(params);
    const response = await fetch(`/api/plants${query ? `?${query}` : ''}`);
    if (!response.ok) throw new Error('Could not load the plant catalog');

    const result = await response.json();
    localStorage.setItem(PLANT_CACHE_KEY, JSON.stringify(initialPlants));
    return result;
  }

  await pause();
  return searchPlants(params, readCachedPlants());
}

export async function getPlant(id) {
  const useStaticFakeApi = import.meta.env.VITE_GITHUB_PAGES === 'true';
  if (import.meta.env.PROD && !useStaticFakeApi && navigator.onLine) {
    const response = await fetch(`/api/plants/${encodeURIComponent(id)}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Could not load this plant');
    return response.json();
  }

  await pause();
  return findPlantById(id, readCachedPlants());
}

export async function listBeds(uid) {
  await pause();
  return readRecords(uid, 'beds');
}

export async function saveBed(uid, bed) {
  await pause();
  return putRecord(uid, 'beds', bed.id ? bed : { ...bed, createdAt: new Date().toISOString() });
}

export async function deleteBed(uid, id) {
  await pause();
  return removeRecord(uid, 'beds', id);
}

export async function listPlantings(uid) {
  await pause();
  return readRecords(uid, 'plantings');
}

export async function createPlanting(uid, record) {
  await pause();
  const plantedAt = new Date();
  const harvestAt = new Date(plantedAt);
  harvestAt.setDate(harvestAt.getDate() + Number(record.daysToHarvest));
  return putRecord(uid, 'plantings', {
    ...record,
    plantedAt: plantedAt.toISOString(),
    harvestAt: harvestAt.toISOString(),
    status: 'Growing',
    progress: 0,
  });
}

export async function updatePlanting(uid, id, changes) {
  await pause();
  const rows = await readRecords(uid, 'plantings');
  const current = rows.find((row) => row.id === id);
  return current ? putRecord(uid, 'plantings', { ...current, ...changes }) : null;
}

export async function deletePlanting(uid, id) {
  await pause();
  return removeRecord(uid, 'plantings', id);
}

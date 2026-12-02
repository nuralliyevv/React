import { getPlant } from './gardenApi.js';
import { putRecord, readRecords, removeRecord } from './userData.js';

const GUEST_FAVORITES_KEY = 'ug:guest-favorites';

function readGuestFavoriteIds() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_FAVORITES_KEY) || '[]');
  } catch {
    return [];
  }
}

async function resolvePlants(ids) {
  const plants = await Promise.all(ids.map((id) => getPlant(id)));
  return plants.filter(Boolean);
}

export async function listFavorites(userId) {
  if (!userId) return resolvePlants(readGuestFavoriteIds());

  const records = await readRecords(userId, 'favorites');
  return resolvePlants(records.map((record) => record.plantId));
}

export async function toggleFavorite(userId, plant) {
  if (!userId) {
    const ids = readGuestFavoriteIds();
    const next = ids.includes(plant.id) ? ids.filter((id) => id !== plant.id) : [...ids, plant.id];
    localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(next));
    return next.includes(plant.id);
  }

  const records = await readRecords(userId, 'favorites');
  const savedRecord = records.find((record) => record.plantId === plant.id);
  if (savedRecord) {
    await removeRecord(userId, 'favorites', savedRecord.id);
    return false;
  }

  await putRecord(userId, 'favorites', { plantId: plant.id, plantName: plant.name });
  return true;
}

export async function removeFavorite(userId, plantId) {
  if (!userId) {
    localStorage.setItem(
      GUEST_FAVORITES_KEY,
      JSON.stringify(readGuestFavoriteIds().filter((id) => id !== plantId)),
    );
    return;
  }

  const records = await readRecords(userId, 'favorites');
  const record = records.find((item) => item.plantId === plantId);
  if (record) await removeRecord(userId, 'favorites', record.id);
}

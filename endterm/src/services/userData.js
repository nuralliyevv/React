import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { firestore, firebaseEnabled } from './firebase';

const localKey = (uid, type) => `ug:${uid}:${type}`;
const localRead = (uid, type) => {
  try {
    return JSON.parse(localStorage.getItem(localKey(uid, type)) || '[]');
  } catch {
    return [];
  }
};
const statusNames = {
  '\u0420\u0430\u0441\u0442\u0451\u0442': 'Growing',
  '\u0413\u043e\u0442\u043e\u0432 \u043a \u0441\u0431\u043e\u0440\u0443': 'Ready to harvest',
  '\u0421\u043e\u0431\u0440\u0430\u043d': 'Harvested',
};
const bedValues = {
  '\u0411\u0430\u043b\u043a\u043e\u043d': 'Balcony',
  '\u041f\u043e\u0434\u043e\u043a\u043e\u043d\u043d\u0438\u043a': 'Windowsill',
  '\u0414\u0430\u0447\u0430': 'Garden',
  '\u0422\u0435\u0440\u0440\u0430\u0441\u0430': 'Terrace',
  '\u0414\u0440\u0443\u0433\u043e\u0435': 'Other',
  '\u0421\u043e\u043b\u043d\u0446\u0435': 'Full sun',
  '\u041f\u043e\u043b\u0443\u0442\u0435\u043d\u044c': 'Partial shade',
  '\u0422\u0435\u043d\u044c': 'Shade',
};
const plantTypes = {
  '\u041e\u0432\u043e\u0449\u0438': 'Vegetables',
  '\u0417\u0435\u043b\u0435\u043d\u044c': 'Herbs',
  '\u042f\u0433\u043e\u0434\u044b': 'Berries',
  '\u0426\u0432\u0435\u0442\u044b': 'Flowers',
};
const plantNames = {
  '\u0422\u043e\u043c\u0430\u0442 \u0427\u0435\u0440\u0440\u0438': 'Cherry Tomato',
  '\u0411\u0430\u0437\u0438\u043b\u0438\u043a \u0434\u0443\u0448\u0438\u0441\u0442\u044b\u0439':
    'Sweet Basil',
  '\u041f\u0435\u0440\u0435\u0446 \u0441\u043b\u0430\u0434\u043a\u0438\u0439': 'Bell Pepper',
  '\u041e\u0433\u0443\u0440\u0435\u0446 \u0411\u0430\u043b\u043a\u043e\u043d\u043d\u044b\u0439':
    'Balcony Cucumber',
  '\u0420\u0443\u043a\u043a\u043e\u043b\u0430': 'Arugula',
  '\u0420\u0435\u0434\u0438\u0441 18 \u0434\u043d\u0435\u0439': '18-Day Radish',
  '\u041c\u044f\u0442\u0430 \u043f\u0435\u0440\u0435\u0447\u043d\u0430\u044f': 'Peppermint',
  '\u0421\u0430\u043b\u0430\u0442 \u041b\u043e\u043b\u043b\u043e \u0420\u043e\u0441\u0441\u0430':
    'Lollo Rosso Lettuce',
  '\u041a\u043b\u0443\u0431\u043d\u0438\u043a\u0430 \u0410\u043b\u044c\u0431\u0438\u043e\u043d':
    'Albion Strawberry',
  '\u0422\u0438\u043c\u044c\u044f\u043d': 'Thyme',
  '\u0428\u043f\u0438\u043d\u0430\u0442 \u041c\u0430\u0442\u0430\u0434\u043e\u0440':
    'Matador Spinach',
  '\u041b\u0443\u043a \u0437\u0435\u043b\u0451\u043d\u044b\u0439': 'Green Onion',
  '\u041f\u0435\u0442\u0440\u0443\u0448\u043a\u0430 \u043a\u0443\u0434\u0440\u044f\u0432\u0430\u044f':
    'Curly Parsley',
  '\u041c\u043e\u0440\u043a\u043e\u0432\u044c \u0410\u043c\u0441\u0442\u0435\u0440\u0434\u0430\u043c\u0441\u043a\u0430\u044f':
    'Amsterdam Carrot',
  '\u041a\u0430\u0431\u0430\u0447\u043e\u043a \u0426\u0443\u043a\u0435\u0448\u0430': 'Zucchini',
  '\u0420\u043e\u0437\u043c\u0430\u0440\u0438\u043d': 'Rosemary',
  '\u041a\u0430\u043b\u0435': 'Kale',
  '\u0413\u043e\u0440\u043e\u0445 \u0441\u0430\u0445\u0430\u0440\u043d\u044b\u0439':
    'Sugar Snap Peas',
  '\u0420\u043e\u043c\u0430\u0448\u043a\u0430 \u0430\u043f\u0442\u0435\u0447\u043d\u0430\u044f':
    'Chamomile',
  '\u041b\u0430\u0432\u0430\u043d\u0434\u0430': 'Lavender',
};
function translateRecord(type, record) {
  const next = { ...record };
  if (type === 'beds') {
    next.location = bedValues[next.location] || next.location;
    next.light = bedValues[next.light] || next.light;
  }
  if (type === 'plantings') {
    next.status = statusNames[next.status] || next.status;
    next.plantType = plantTypes[next.plantType] || next.plantType;
    for (const [from, to] of Object.entries(plantNames))
      if (next.plantName?.startsWith(from)) {
        next.plantName = next.plantName.replace(from, to);
        break;
      }
    for (const [from, to] of Object.entries(bedValues))
      if (next.bedName?.startsWith(from)) {
        next.bedName = next.bedName.replace(from, to);
        break;
      }
  }
  return next;
}
export async function readRecords(uid, type) {
  if (!firebaseEnabled) {
    const rows = localRead(uid, type);
    const translated = rows.map((row) => translateRecord(type, row));
    if (JSON.stringify(rows) !== JSON.stringify(translated))
      localStorage.setItem(localKey(uid, type), JSON.stringify(translated));
    return translated;
  }
  const snap = await getDocs(collection(firestore, 'users', uid, type));
  return snap.docs.map((item) => translateRecord(type, { id: item.id, ...item.data() }));
}
export async function putRecord(uid, type, record) {
  const id = record.id || crypto.randomUUID();
  const value = { ...record, id };
  if (!firebaseEnabled) {
    const rows = localRead(uid, type);
    const next = rows.some((x) => x.id === id)
      ? rows.map((x) => (x.id === id ? value : x))
      : [value, ...rows];
    localStorage.setItem(localKey(uid, type), JSON.stringify(next));
  } else {
    const { id: ignored, ...payload } = value;
    await setDoc(doc(firestore, 'users', uid, type, id), payload);
  }
  return value;
}
export async function removeRecord(uid, type, id) {
  if (!firebaseEnabled)
    localStorage.setItem(
      localKey(uid, type),
      JSON.stringify(localRead(uid, type).filter((x) => x.id !== id)),
    );
  else await deleteDoc(doc(firestore, 'users', uid, type, id));
}

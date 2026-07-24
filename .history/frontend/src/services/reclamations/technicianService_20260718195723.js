const STORAGE_KEY = 'bellaluxe-technicians';

function readStorage() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(items) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

function createId(prefix = 'item') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function listTechnicians() {
  const items = readStorage();
  if (items.length > 0) return items;
  const seed = [
    { id: createId('tech'), name: 'M. Benali', specialty: 'Plomberie', phone: '0600000000', active: true },
    { id: createId('tech'), name: 'M. El Amrani', specialty: 'Électricité', phone: '0611111111', active: true },
  ];
  writeStorage(seed);
  return seed;
}

export async function createTechnician(payload) {
  const items = readStorage();
  const record = { id: createId('tech'), name: payload.name || 'Technicien', specialty: payload.specialty || 'Général', phone: payload.phone || '', active: payload.active !== false, createdAt: new Date().toISOString() };
  items.unshift(record);
  writeStorage(items);
  return record;
}

export async function updateTechnician(id, updates) {
  const items = readStorage();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const updated = { ...items[index], ...updates };
  items[index] = updated;
  writeStorage(items);
  return updated;
}

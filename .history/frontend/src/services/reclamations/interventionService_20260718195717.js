const STORAGE_KEY = 'bellaluxe-interventions';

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

export async function listInterventions() {
  return readStorage();
}

export async function createIntervention(payload) {
  const items = readStorage();
  const record = {
    id: createId('intervention'),
    title: payload.title || 'Intervention',
    reclamationId: payload.reclamationId || null,
    technicianId: payload.technicianId || null,
    status: payload.status || 'planifiée',
    dueDate: payload.dueDate || null,
    notes: payload.notes || '',
    createdAt: new Date().toISOString(),
  };
  items.unshift(record);
  writeStorage(items);
  return record;
}

export async function updateIntervention(id, updates) {
  const items = readStorage();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const updated = { ...items[index], ...updates };
  items[index] = updated;
  writeStorage(items);
  return updated;
}

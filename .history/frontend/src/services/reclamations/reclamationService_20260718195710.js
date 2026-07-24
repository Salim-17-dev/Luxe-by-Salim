const STORAGE_KEY = 'bellaluxe-reclamations';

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

export async function listReclamations() {
  return readStorage();
}

export async function createReclamation(payload) {
  const items = readStorage();
  const record = {
    id: createId('reclamation'),
    title: payload.title || 'Réclamation',
    description: payload.description || '',
    category: payload.category || 'autre',
    priority: payload.priority || 'medium',
    status: 'nouvelle',
    createdAt: new Date().toISOString(),
    ownerId: payload.ownerId || 'owner-demo',
    unitId: payload.unitId || null,
    assignedTo: null,
    timeline: [
      {
        id: createId('timeline'),
        type: 'created',
        message: 'Réclamation créée',
        createdAt: new Date().toISOString(),
      },
    ],
  };
  items.unshift(record);
  writeStorage(items);
  return record;
}

export async function updateReclamation(id, updates) {
  const items = readStorage();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const updated = { ...items[index], ...updates };
  items[index] = updated;
  writeStorage(items);
  return updated;
}

export async function assignReclamation(id, technicianId) {
  return updateReclamation(id, { assignedTo: technicianId, status: 'assignée' });
}

export async function addTimelineEntry(id, entry) {
  const items = readStorage();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const nextEntry = { id: createId('timeline'), ...entry };
  items[index].timeline = [...(items[index].timeline || []), nextEntry];
  writeStorage(items);
  return nextEntry;
}

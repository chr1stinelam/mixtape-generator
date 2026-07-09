const STORAGE_KEY = 'mixtape-generator:past-mixtapes';
const MAX_SAVED = 20;

export function loadPastMixtapes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePastMixtape(mixtape) {
  const existing = loadPastMixtapes();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    ...mixtape,
  };
  const next = [entry, ...existing].slice(0, MAX_SAVED);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return entry;
}

export function deletePastMixtape(id) {
  const next = loadPastMixtapes().filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

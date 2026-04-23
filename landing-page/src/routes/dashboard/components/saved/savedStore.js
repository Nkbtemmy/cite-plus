// Lightweight localStorage-backed bookmark store. Itinerary list pages can
// import { toggleSaved, isSaved } to give travelers a "save for later" tool
// even before the backend has a /favorites endpoint.

const KEY = 'citeplus_saved_itineraries';

export const getSaved = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (_) { return []; }
};

const writeSaved = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('citeplus:saved-changed'));
  } catch (_) {}
};

export const isSaved = (id) => getSaved().some(it => it.id === id);

export const toggleSaved = (itinerary) => {
  if (!itinerary?.id) return false;
  const current = getSaved();
  const exists = current.some(it => it.id === itinerary.id);
  if (exists) {
    writeSaved(current.filter(it => it.id !== itinerary.id));
    return false;
  }
  // Snapshot just the fields the saved-page renders. Avoids storing huge blobs.
  const snapshot = {
    id: itinerary.id,
    title: itinerary.title,
    location: itinerary.location,
    price: itinerary.price,
    durationDays: itinerary.durationDays,
    coverImage: itinerary.coverImage || itinerary.images?.[0] || null,
    savedAt: Date.now(),
  };
  writeSaved([snapshot, ...current]);
  return true;
};

export const removeSaved = (id) => {
  writeSaved(getSaved().filter(it => it.id !== id));
};

export const clearSaved = () => writeSaved([]);

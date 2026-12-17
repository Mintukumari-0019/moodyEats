import axios from 'axios';

const STALE_STORAGE_KEYS = [
  'moodyeats_custom_foods',
  'moodyeats_deleted_ids',
  'moodyeats_updated_foods'
];

const clearStaleLocalFoodCache = () => {
  if (typeof window === 'undefined') return;
  try {
    for (const key of STALE_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch (e) {
    // ignore storage access errors
  }
};

/**
 * Fetches food items directly from the MongoDB-backed backend API.
 */
export const fetchAllFoods = async (apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000') => {
  clearStaleLocalFoodCache();
  const res = await axios.get(`${apiUrl}/api/food/list`);
  if (res.data && res.data.success && Array.isArray(res.data.data)) {
    return res.data.data;
  }
  throw new Error(res.data?.message || 'Failed to load food items from server');
};

/**
 * Subscribes to live refresh notifications from Admin panel and tab focus events
 * so the frontend re-fetches actual MongoDB records from the backend API.
 */
export const subscribeToFoodUpdates = (callback) => {
  if (typeof window === 'undefined') return () => {};

  let bc = null;
  try {
    bc = new BroadcastChannel('moodyeats_sync_channel');
    bc.onmessage = (e) => {
      if (e.data && e.data.type === 'FOODS_UPDATED') {
        callback();
      }
    };
  } catch (err) {
    // broadcastchannel fallback
  }

  const handleFocus = () => callback();
  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      callback();
    }
  };

  window.addEventListener('focus', handleFocus);
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    window.removeEventListener('focus', handleFocus);
    document.removeEventListener('visibilitychange', handleVisibility);
    if (bc) {
      bc.close();
    }
  };
};

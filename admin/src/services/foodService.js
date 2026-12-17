import axios from 'axios';
import { url, frontendUrl } from '../assets/assets';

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

// Lightweight iframe ping so an open Frontend tab re-fetches from MongoDB immediately
let syncFrame = null;

export const initSync = () => {
  if (typeof window === 'undefined') return;
  clearStaleLocalFoodCache();

  if (!syncFrame) {
    let frame = document.getElementById('moodyeats-sync-frame');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'moodyeats-sync-frame';
      frame.src = `${frontendUrl}/sync.html`;
      frame.style.display = 'none';
      frame.style.position = 'fixed';
      frame.style.width = '0';
      frame.style.height = '0';
      frame.style.border = 'none';
      document.body.appendChild(frame);
    }
    syncFrame = frame;
  }
};

const notifyFrontendRefresh = () => {
  try {
    initSync();
    if (syncFrame && syncFrame.contentWindow) {
      syncFrame.contentWindow.postMessage({ type: 'MOODYEATS_NOTIFY_REFRESH' }, '*');
    }
  } catch (e) {
    console.warn('[Sync] Could not notify frontend to refresh:', e.message);
  }
};

const extractErrorMessage = (err, fallback) => {
  return err?.response?.data?.message || err?.message || fallback;
};

/**
 * Fetches all food items directly from the MongoDB-backed backend API.
 */
export const fetchAllFoods = async () => {
  const res = await axios.get(`${url}/api/food/list`);
  if (res.data && res.data.success && Array.isArray(res.data.data)) {
    return res.data.data;
  }
  throw new Error(res.data?.message || 'Failed to fetch food items from backend');
};

/**
 * Add a new food item directly to MongoDB via backend Multer + Mongoose API.
 */
export const addFood = async ({ name, description, price, category, imageFile }) => {
  try {
    const formData = new FormData();
    formData.append("name", (name || "").trim());
    formData.append("description", (description || "").trim());
    formData.append("price", Number(price));
    formData.append("category", category);
    formData.append("image", imageFile);

    const res = await axios.post(`${url}/api/food/add`, formData);
    if (res.data && res.data.success) {
      notifyFrontendRefresh();
      return {
        success: true,
        message: res.data.message || 'Food item added successfully!',
        data: res.data.data
      };
    }

    return {
      success: false,
      message: res.data?.message || 'Failed to add food item'
    };
  } catch (err) {
    console.error("Add food API error:", err);
    return {
      success: false,
      message: extractErrorMessage(err, 'Failed to save food item to database')
    };
  }
};

/**
 * Remove food item from MongoDB and delete its image from uploads via backend API.
 */
export const removeFood = async (id, name = '') => {
  try {
    const res = await axios.post(`${url}/api/food/remove`, { id });
    if (res.data && res.data.success) {
      notifyFrontendRefresh();
      return {
        success: true,
        message: res.data.message || `"${name || 'Dish'}" removed from the menu.`
      };
    }

    return {
      success: false,
      message: res.data?.message || 'Failed to remove food item'
    };
  } catch (err) {
    console.error("Remove food API error:", err);
    return {
      success: false,
      message: extractErrorMessage(err, 'Failed to remove food item from database')
    };
  }
};

/**
 * Update existing food item in MongoDB via backend API.
 */
export const updateFood = async ({ id, name, description, price, category, imageFile }) => {
  try {
    const formData = new FormData();
    formData.append("id", id);
    formData.append("name", (name || "").trim());
    formData.append("description", (description || "").trim());
    formData.append("price", Number(price));
    formData.append("category", category);
    if (imageFile) {
      formData.append("image", imageFile);
    }

    const res = await axios.post(`${url}/api/food/update`, formData);
    if (res.data && res.data.success) {
      notifyFrontendRefresh();
      return {
        success: true,
        message: res.data.message || 'Food item updated successfully!',
        data: res.data.data
      };
    }

    return {
      success: false,
      message: res.data?.message || 'Failed to update food item'
    };
  } catch (err) {
    console.error("Update food API error:", err);
    return {
      success: false,
      message: extractErrorMessage(err, 'Failed to update food item in database')
    };
  }
};

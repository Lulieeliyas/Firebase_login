// src/services/databaseService.js
import { ref, set, push, get, update, remove, query, orderByChild, equalTo } from "firebase/database";
import { database } from "../firebase"; // This will now work

// Helper function to get user-specific reference
const getUserRef = (userId, path = "") => {
  return ref(database, `users/${userId}${path ? `/${path}` : ""}`);
};

// Get reference to a specific collection/node
export const getCollectionRef = (collectionPath) => {
  return ref(database, collectionPath);
};

// ============ CREATE OPERATIONS ============

// Write data with custom ID
export const writeData = async (path, data) => {
  try {
    const dataRef = ref(database, path);
    await set(dataRef, {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { success: true, path };
  } catch (error) {
    console.error("Error writing data:", error);
    throw error;
  }
};

// Push data with auto-generated key
export const pushData = async (path, data) => {
  try {
    const dataRef = ref(database, path);
    const newDataRef = push(dataRef);
    await set(newDataRef, {
      ...data,
      id: newDataRef.key,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { success: true, id: newDataRef.key, path: `${path}/${newDataRef.key}` };
  } catch (error) {
    console.error("Error pushing data:", error);
    throw error;
  }
};

// Write user-specific data
export const writeUserData = async (userId, path, data) => {
  try {
    const userDataRef = getUserRef(userId, path);
    await set(userDataRef, {
      ...data,
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { success: true, path: `users/${userId}/${path}` };
  } catch (error) {
    console.error("Error writing user data:", error);
    throw error;
  }
};

// Push user-specific data with auto-generated key
export const pushUserData = async (userId, path, data) => {
  try {
    const userCollectionRef = getUserRef(userId, path);
    const newDataRef = push(userCollectionRef);
    await set(newDataRef, {
      ...data,
      id: newDataRef.key,
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { success: true, id: newDataRef.key };
  } catch (error) {
    console.error("Error pushing user data:", error);
    throw error;
  }
};

// ============ READ OPERATIONS ============

// Read data from a specific path
export const readData = async (path) => {
  try {
    const dataRef = ref(database, path);
    const snapshot = await get(dataRef);
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    } else {
      return { success: true, data: null, message: "No data available" };
    }
  } catch (error) {
    console.error("Error reading data:", error);
    throw error;
  }
};

// Read user-specific data
export const readUserData = async (userId, path = "") => {
  try {
    const userDataRef = getUserRef(userId, path);
    const snapshot = await get(userDataRef);
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    } else {
      return { success: true, data: null, message: "No user data available" };
    }
  } catch (error) {
    console.error("Error reading user data:", error);
    throw error;
  }
};

// Query data with filters
export const queryData = async (path, field, value) => {
  try {
    const dataRef = ref(database, path);
    const dataQuery = query(dataRef, orderByChild(field), equalTo(value));
    const snapshot = await get(dataQuery);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      // Convert object to array with keys
      const dataArray = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
      return { success: true, data: dataArray };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error("Error querying data:", error);
    throw error;
  }
};

// ============ UPDATE OPERATIONS ============

// Update data at a specific path
export const updateData = async (path, updates) => {
  try {
    const dataRef = ref(database, path);
    await update(dataRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    return { success: true, path };
  } catch (error) {
    console.error("Error updating data:", error);
    throw error;
  }
};

// Update user-specific data
export const updateUserData = async (userId, path, updates) => {
  try {
    const userDataRef = getUserRef(userId, path);
    await update(userDataRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    return { success: true, path: `users/${userId}/${path}` };
  } catch (error) {
    console.error("Error updating user data:", error);
    throw error;
  }
};

// ============ DELETE OPERATIONS ============

// Delete data at a specific path
export const deleteData = async (path) => {
  try {
    const dataRef = ref(database, path);
    await remove(dataRef);
    return { success: true, path };
  } catch (error) {
    console.error("Error deleting data:", error);
    throw error;
  }
};

// Delete user-specific data
export const deleteUserData = async (userId, path) => {
  try {
    const userDataRef = getUserRef(userId, path);
    await remove(userDataRef);
    return { success: true, path: `users/${userId}/${path}` };
  } catch (error) {
    console.error("Error deleting user data:", error);
    throw error;
  }
};
// src/contexts/DatabaseContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../firebase";
import * as dbService from "../services/databaseService";

const DatabaseContext = createContext();

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error("useDatabase must be used within a DatabaseProvider");
  }
  return context;
};

export const DatabaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchUserData(currentUser.uid);
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchUserData = async (userId) => {
    try {
      const result = await dbService.readUserData(userId, "profile");
      if (result.success && result.data) {
        setUserData(result.data);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // CRUD operations exposed to components
  const value = {
    user,
    userData,
    loading,
    // Create operations
    writeData: dbService.writeData,
    pushData: dbService.pushData,
    writeUserData: (path, data) => {
      if (!user) return Promise.reject("No user logged in");
      return dbService.writeUserData(user.uid, path, data);
    },
    pushUserData: (path, data) => {
      if (!user) return Promise.reject("No user logged in");
      return dbService.pushUserData(user.uid, path, data);
    },
    
    // Read operations
    readData: dbService.readData,
    readUserData: (path) => {
      if (!user) return Promise.reject("No user logged in");
      return dbService.readUserData(user.uid, path);
    },
    queryData: dbService.queryData,
    
    // Update operations
    updateData: dbService.updateData,
    updateUserData: (path, updates) => {
      if (!user) return Promise.reject("No user logged in");
      return dbService.updateUserData(user.uid, path, updates);
    },
    
    // Delete operations
    deleteData: dbService.deleteData,
    deleteUserData: (path) => {
      if (!user) return Promise.reject("No user logged in");
      return dbService.deleteUserData(user.uid, path);
    },
    
    // Refresh user data
    refreshUserData: () => {
      if (!user) return Promise.reject("No user logged in");
      return fetchUserData(user.uid);
    }
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
};
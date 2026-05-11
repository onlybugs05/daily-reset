import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

export const THEMES = {
  dark: {
    id: 'dark',
    name: 'Midnight',
    bg: '#0a0a0c',
    card: 'rgba(255, 255, 255, 0.05)',
    accent: '#7c4dff',
    accentSecondary: '#00e5ff',
    text: '#ffffff',
    textSecondary: 'rgba(255, 255, 255, 0.6)',
  },
  calm: {
    id: 'calm',
    name: 'Ocean Breeze',
    bg: '#0f172a',
    card: 'rgba(56, 189, 248, 0.1)',
    accent: '#38bdf8',
    accentSecondary: '#2dd4bf',
    text: '#f8fafc',
    textSecondary: '#94a3b8',
  },
  sunset: {
    id: 'sunset',
    name: 'Warm Sunset',
    bg: '#1c1917',
    card: 'rgba(251, 146, 60, 0.1)',
    accent: '#fb923c',
    accentSecondary: '#f87171',
    text: '#fff7ed',
    textSecondary: '#d6d3d1',
  }
};

export const AppProvider = ({ children }) => {
  const [moodLogs, setMoodLogs] = useState([]);
  const [settings, setSettings] = useState({ themeId: 'dark', setupComplete: false });
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const logs = await AsyncStorage.getItem('mood_logs');
      const sets = await AsyncStorage.getItem('settings');
      const favs = await AsyncStorage.getItem('favorites');
      
      if (logs) setMoodLogs(JSON.parse(logs));
      if (sets) setSettings(JSON.parse(sets));
      if (favs) setFavorites(JSON.parse(favs));
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    AsyncStorage.setItem('mood_logs', JSON.stringify(moodLogs));
  }, [moodLogs]);

  useEffect(() => {
    AsyncStorage.setItem('settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    AsyncStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const addMoodLog = (entry) => {
    const newLog = { 
      id: Math.random().toString(36).substring(7), 
      timestamp: new Date().toISOString(), 
      ...entry 
    };
    setMoodLogs(prev => [newLog, ...prev]);
  };

  const setTheme = (themeId) => {
    setSettings(prev => ({ ...prev, themeId }));
  };

  const clearData = async () => {
    await AsyncStorage.clear();
    setMoodLogs([]);
    setFavorites([]);
    setSettings({ themeId: 'dark', setupComplete: false });
  };

  const activeTheme = THEMES[settings.themeId] || THEMES.dark;

  return (
    <AppContext.Provider value={{ 
      moodLogs, addMoodLog, 
      settings, setSettings, 
      favorites, clearData,
      loading,
      theme: activeTheme,
      setTheme
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

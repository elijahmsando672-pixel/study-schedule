import { useColorScheme as useSystemColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';

let cachedPref: 'auto' | 'light' | 'dark' | null = null;
let listeners: Array<(val: 'auto' | 'light' | 'dark') => void> = [];

export function setThemePreference(val: 'auto' | 'light' | 'dark') {
  cachedPref = val;
  listeners.forEach(fn => fn(val));
  AsyncStorage.setItem('themePreference', val);
}

export function useColorScheme(): 'light' | 'dark' {
  const systemScheme = useSystemColorScheme();
  const [pref, setPref] = useState<'auto' | 'light' | 'dark' | null>(cachedPref);

  useEffect(() => {
    AsyncStorage.getItem('themePreference').then(val => {
      if (val) {
        cachedPref = val as 'auto' | 'light' | 'dark';
        setPref(val as 'auto' | 'light' | 'dark');
      }
    });

    listeners.push(setPref);
    return () => {
      listeners = listeners.filter(fn => fn !== setPref);
    };
  }, []);

  if (!pref || pref === 'auto') return systemScheme ?? 'light';
  return pref;
}

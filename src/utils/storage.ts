/**
 * Utility functions for working with localStorage and JSON data
 */

/**
 * Retrieves and parses JSON data from localStorage
 * @param key The localStorage key to retrieve
 * @param fallback Default value to return if key doesn't exist or parsing fails
 * @returns Parsed object or fallback value
 */
export function getJSON<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return fallback;
    
    return JSON.parse(item) as T;
  } catch (error) {
    console.warn(`Error retrieving ${key} from localStorage:`, error);
    return fallback;
  }
}

/**
 * Stringifies and stores data in localStorage
 * @param key The localStorage key to set
 * @param value The value to stringify and store
 */
export function setJSON<T>(key: string, value: T): void {
  try {
    const json = JSON.stringify(value);
    localStorage.setItem(key, json);
  } catch (error) {
    console.warn(`Error storing ${key} in localStorage:`, error);
  }
}

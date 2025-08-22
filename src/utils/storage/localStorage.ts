// Generic localStorage utilities
export class LocalStorageError extends Error {
    constructor(message: string, public readonly operation: string) {
      super(message);
      this.name = 'LocalStorageError';
    }
  }
  
  // Generic localStorage operations
  export const storage = {
    // Get item with type safety
    get: <T>(key: string): T | null => {
      try {
        const item = localStorage.getItem(key);
        if (item === null) return null;
        return JSON.parse(item) as T;
      } catch (error) {
        console.error(`Error reading from localStorage (${key}):`, error);
        throw new LocalStorageError(`Failed to read ${key}`, 'read');
      }
    },
  
    // Set item with type safety
    set: <T>(key: string, value: T): void => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error(`Error writing to localStorage (${key}):`, error);
        throw new LocalStorageError(`Failed to write ${key}`, 'write');
      }
    },
  
    // Remove item
    remove: (key: string): void => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error(`Error removing from localStorage (${key}):`, error);
        throw new LocalStorageError(`Failed to remove ${key}`, 'remove');
      }
    },
  
    // Clear all storage
    clear: (): void => {
      try {
        localStorage.clear();
      } catch (error) {
        console.error('Error clearing localStorage:', error);
        throw new LocalStorageError('Failed to clear storage', 'clear');
      }
    },
  
    // Check if storage is available
    isAvailable: (): boolean => {
      try {
        const testKey = '__storage_test__';
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        return true;
      } catch {
        return false;
      }
    }
  };
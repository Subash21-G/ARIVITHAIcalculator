import { Catalog, Entry, Food, Values } from './engine';
export interface Meal {
  name: string;
  items: Entry[];
  yieldG?: number;
  servings?: number;
  date?: string;
  slot?: string;
}
export class Data {
  custom: Food[] = [];
  saved: Meal[] = [];
  logs: Meal[] = [];
  favorites: string[] = [];
  recent: string[] = [];
  usage: Values = {};
  water: Values = {};
  waterGoal = 2000;
  steps: Values = {};
  pulse: Values = {};
  currency = 'INR';
  target = 2000;
  targets: Values = {};
}
export async function catalog(): Promise<Catalog> {
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch('foods.json', { signal: AbortSignal.timeout(15000) });
      if (response.ok) {
        const data: Catalog = await response.json();
        if (data.foods?.length && data.defs) return data;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** i));
  }
  throw Error('Catalog unavailable');
}
export class Library {
  private db?: IDBDatabase;
  open(): Promise<Data> {
    return new Promise((resolve, reject) => {
      const r = indexedDB.open('arivithai-food', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('library');
      r.onerror = reject;
      r.onblocked = reject;
      r.onsuccess = () => {
        this.db = r.result;
        const get = this.db.transaction('library').objectStore('library').get('data');
        get.onerror = reject;
        get.onsuccess = () => resolve(Object.assign(new Data(), get.result));
      };
    });
  }
  write(data: Data): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) return reject();
      const tx = this.db.transaction('library', 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = reject;
      tx.objectStore('library').put(data, 'data');
    });
  }
}

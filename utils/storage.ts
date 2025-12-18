// localStorage utilities for LingoGalaxy

export interface HistoryItem {
  id: string;
  title: string;
  mode: string;
  timestamp: number;
  nodes: any[];
  links: any[];
}

const HISTORY_KEY = 'stellarmind_history';
const SETTINGS_KEY = 'stellarmind_settings';

export const storage = {
  // History Management
  getHistory(): HistoryItem[] {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load history:', e);
      return [];
    }
  },

  saveHistory(history: HistoryItem[]): void {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  },

  addHistoryItem(item: HistoryItem): void {
    const history = this.getHistory();
    // Add to beginning, limit to 50 items
    const newHistory = [item, ...history].slice(0, 50);
    this.saveHistory(newHistory);
  },

  deleteHistoryItem(id: string): void {
    const history = this.getHistory();
    const filtered = history.filter(item => item.id !== id);
    this.saveHistory(filtered);
  },

  clearHistory(): void {
    localStorage.removeItem(HISTORY_KEY);
  },

  // Settings Management
  getSettings(): { language: string } {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : { language: 'zh' };
    } catch (e) {
      return { language: 'zh' };
    }
  },

  saveSettings(settings: { language: string }): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  }
};


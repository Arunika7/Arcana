// Frontend API Client
const API_BASE = '/api';

async function handleResponse(response) {
  if (!response.ok) {
    let errorDetail = `Error ${response.status}: ${response.statusText}`;
    try {
      const data = await response.json();
      if (data.detail) {
        errorDetail = data.detail;
      }
    } catch (_) { }
    throw new Error(errorDetail);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export const api = {
  // Categories & Spreads
  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return handleResponse(res);
  },

  async getSpreads() {
    const res = await fetch(`${API_BASE}/spreads`);
    return handleResponse(res);
  },

  // Cards Library
  async getCards(params = {}) {
    const query = new URLSearchParams();
    if (params.arcana) query.append('arcana', params.arcana);
    if (params.suit) query.append('suit', params.suit);
    if (params.search) query.append('search', params.search);
    const res = await fetch(`${API_BASE}/cards?${query.toString()}`);
    return handleResponse(res);
  },

  async getCardById(cardId) {
    const res = await fetch(`${API_BASE}/cards/${cardId}`);
    return handleResponse(res);
  },

  // Reading Lifecycle
  async createReading(data) {
    const res = await fetch(`${API_BASE}/readings/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async reshuffleReading(readingId) {
    const res = await fetch(`${API_BASE}/readings/${readingId}/shuffle`, {
      method: 'POST',
    });
    return handleResponse(res);
  },

  async selectCards(readingId, selectedPositions) {
    const res = await fetch(`${API_BASE}/readings/${readingId}/select`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selected_positions: selectedPositions }),
    });
    return handleResponse(res);
  },

  async revealCards(readingId, positionIndex = null) {
    const res = await fetch(`${API_BASE}/readings/${readingId}/reveal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(positionIndex ? { position_index: positionIndex } : {}),
    });
    return handleResponse(res);
  },

  async interpretReading(readingId, options = {}) {
    const res = await fetch(`${API_BASE}/readings/${readingId}/interpret`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    });
    return handleResponse(res);
  },

  async getReadingHistory() {
    const res = await fetch(`${API_BASE}/readings/history`);
    return handleResponse(res);
  },

  async getReading(readingId) {
    const res = await fetch(`${API_BASE}/readings/${readingId}`);
    return handleResponse(res);
  },

  async deleteReading(readingId) {
    const res = await fetch(`${API_BASE}/readings/${readingId}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Settings
  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`);
    return handleResponse(res);
  },

  async updateSettings(settings) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return handleResponse(res);
  },
};

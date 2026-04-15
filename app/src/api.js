const API_BASE = import.meta.env.VITE_API_BASE || "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export function getGames() {
  return request("/api/games");
}

export function getGame(id) {
  return request(`/api/games/${id}`);
}

export function createSession(name) {
  return request("/api/sessions", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function getSession(id) {
  return request(`/api/sessions/${id}`);
}

export function postEvent(sessionId, type, payload = {}) {
  return request("/api/events", {
    method: "POST",
    body: JSON.stringify({ sessionId, type, payload }),
  });
}

export function getServerTime() {
  return request("/api/time");
}

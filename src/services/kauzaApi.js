const API_BASE = process.env.REACT_APP_KAUZA_API_URL || '';

function buildUrl(recurso, id = null) {
  if (!API_BASE) return '';
  const queryId = id !== null && id !== undefined ? `&id=${encodeURIComponent(id)}` : '';
  return `${API_BASE}?recurso=${encodeURIComponent(recurso)}${queryId}`;
}

export async function fetchRecursoApi(recurso, fallbackData) {
  const url = buildUrl(recurso);
  if (!url) return { data: fallbackData, source: 'local' };

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al obtener ${recurso}`);
  }
  const data = await response.json();
  return { data, source: 'api' };
}

export async function crearRecursoApi(recurso, payload) {
  const url = buildUrl(recurso);
  if (!url) return payload;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al crear en ${recurso}`);
  }
  return await response.json();
}

export async function actualizarRecursoApi(recurso, id, payload) {
  const url = buildUrl(recurso, id);
  if (!url) return payload;

  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al actualizar ${recurso}`);
  }
  return await response.json();
}

export async function eliminarRecursoApi(recurso, id) {
  const url = buildUrl(recurso, id);
  if (!url) return { eliminado: true, id };

  const response = await fetch(url, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al eliminar en ${recurso}`);
  }
  return await response.json();
}
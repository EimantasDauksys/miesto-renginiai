import { useEffect, useState } from 'react';

// Prisijungimo žetonas laikomas naršyklėje, kad perkrovus puslapį nereikėtų jungtis iš naujo
const TOKEN_KEY = 'token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

// Visi kreipiniai į serverio REST API eina per šią funkciją.
// body gali būti objektas (siunčiamas kaip JSON) arba FormData (nuotraukoms).
export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const res = await fetch(`/api${path}`, { method, headers, body }).catch(() => {
    throw new Error('Nėra ryšio su serveriu, pabandykite vėliau');
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    // Žetonas nebegalioja arba vartotojas užblokuotas - pranešam auth.jsx, kad parodytų prisijungimo langą
    if (res.status === 401 && token) window.dispatchEvent(new Event('session-ended'));
    const error = new Error(data?.message || 'Serveris neatsako, pabandykite vėliau');
    error.status = res.status;
    error.fields = data?.errors ?? {}; // klaidos prie atskirų formos laukų
    throw error;
  }
  return data;
}

// Duomenų gavimas puslapyje: { data, error, reload }. Kol kraunama, data yra null.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true; // išėjus iš puslapio pavėluotas atsakymas ignoruojamas
    api(path)
      .then((data) => active && setState({ data, error: null }))
      .catch((err) => active && setState({ data: null, error: err.message }));
    return () => {
      active = false;
    };
  }, [path, version]);

  return { ...state, reload: () => setVersion((v) => v + 1) };
}

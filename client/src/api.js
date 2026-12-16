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

  const res = await fetch(`/api${path}`, { method, headers, body });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || 'Serveris neatsako, pabandykite vėliau');
    error.status = res.status;
    error.fields = data?.errors ?? {}; // klaidos prie atskirų formos laukų
    throw error;
  }
  return data;
}

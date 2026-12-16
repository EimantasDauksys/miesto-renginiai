import { useApi } from '../api.js';

export const EMPTY_FILTER = { category: '', from: '', to: '' };

// Paieška pagal kategoriją ir laiką. Rezultatai atsinaujina iškart, be mygtuko "Ieškoti".
export default function EventFilter({ filter, onChange }) {
  const { data: categories } = useApi('/categories');
  const set = (change) => onChange({ ...filter, ...change });
  const isEmpty = Object.values(filter).every((value) => !value);

  return (
    <div className="filter" role="search" aria-label="Renginių paieška">
      <div className="d-flex flex-wrap gap-2" role="group" aria-label="Kategorija">
        {[{ _id: '', name: 'Visi' }, ...(categories ?? [])].map(({ _id, name }) => (
          <button key={_id} type="button" className="chip" aria-pressed={filter.category === _id} onClick={() => set({ category: _id })}>
            {name}
          </button>
        ))}
      </div>
      <div className="d-flex flex-wrap align-items-end gap-3">
        <label>
          Nuo
          <input className="form-control" type="date" value={filter.from} onChange={(e) => set({ from: e.target.value })} />
        </label>
        <label>
          Iki
          <input className="form-control" type="date" value={filter.to} min={filter.from} onChange={(e) => set({ to: e.target.value })} />
        </label>
        <button type="button" className="btn btn-link px-0" disabled={isEmpty} onClick={() => onChange(EMPTY_FILTER)}>Išvalyti</button>
      </div>
    </div>
  );
}

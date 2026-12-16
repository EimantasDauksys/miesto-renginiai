import { useState } from 'react';
import { api, useApi } from '../../api.js';

// Kategorijų įvedimas ir trynimas (tik administratoriui)
export default function CategoriesPage() {
  const { data: categories, error, reload } = useApi('/categories');
  const [actionError, setActionError] = useState('');

  async function handleAdd(e) {
    e.preventDefault();
    const form = e.target;
    setActionError('');
    try {
      await api('/categories', { method: 'POST', body: { name: form.elements.name.value } });
      form.reset();
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Ar tikrai ištrinti kategoriją „${category.name}“?`)) return;
    setActionError('');
    try {
      await api(`/categories/${category._id}`, { method: 'DELETE' });
    } catch (err) {
      setActionError(err.message); // pvz. kategorija naudojama renginiuose
    }
    reload();
  }

  return (
    <div className="panel mx-auto" style={{ maxWidth: 560 }}>
      <h1 className="h3 mb-3">Kategorijos</h1>
      {(error || actionError) && <div className="alert alert-danger" role="alert">{error || actionError}</div>}
      <form className="d-flex gap-2 mb-3" onSubmit={handleAdd}>
        <input className="form-control" name="name" placeholder="Nauja kategorija" aria-label="Nauja kategorija" />
        <button className="btn btn-primary">Pridėti</button>
      </form>
      {!categories && !error && <p>Kraunama...</p>}
      <ul className="list-group">
        {categories?.map((category) => (
          <li key={category._id} className="list-group-item d-flex justify-content-between align-items-center">
            {category.name}
            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(category)}>Ištrinti</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

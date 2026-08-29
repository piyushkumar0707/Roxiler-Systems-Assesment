import { useEffect, useState } from 'react';
import api from '../../api/client';
import Navbar from '../../components/Navbar';
import { validateName, validateAddress, validateEmail } from '../../utils/validators';

const emptyForm = { name: '', email: '', address: '', ownerId: '' };

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverMsg, setServerMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stores', { params: { ...filters, sortBy, order } });
      setStores(data.stores);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const validate = () => {
    const errs = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
    };
    setErrors(errs);
    return Object.values(errs).every((v) => !v);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setServerMsg('');
    if (!validate()) return;

    try {
      await api.post('/admin/stores', { ...form, ownerId: form.ownerId || undefined });
      setForm(emptyForm);
      setShowForm(false);
      fetchStores();
    } catch (err) {
      setServerMsg(err.response?.data?.message || 'Failed to create store');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold text-slate-900">Stores</h1>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md hover:bg-slate-800"
          >
            {showForm ? 'Cancel' : '+ Add store'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-lg p-5 mb-6 grid sm:grid-cols-2 gap-4">
            {serverMsg && (
              <p className="sm:col-span-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {serverMsg}
              </p>
            )}
            <div>
              <label className="block text-sm text-slate-600 mb-1">Store name (20-60 chars)</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Store email</label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Owner user ID (optional)</label>
              <input
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                placeholder="ID of a store_owner user"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md">Create store</button>
            </div>
          </form>
        )}

        <form onSubmit={handleFilter} className="flex flex-wrap gap-3 mb-4">
          <input
            placeholder="Filter by name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[140px]"
          />
          <input
            placeholder="Filter by email"
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[140px]"
          />
          <input
            placeholder="Filter by address"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[140px]"
          />
          <button className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md">Filter</button>
        </form>

        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                {['name', 'email', 'address'].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-2 font-medium cursor-pointer select-none"
                    onClick={() => {
                      setSortBy(col);
                      setOrder(sortBy === col && order === 'ASC' ? 'DESC' : 'ASC');
                    }}
                  >
                    {col[0].toUpperCase() + col.slice(1)}
                    {sortBy === col ? (order === 'ASC' ? ' ▲' : ' ▼') : ''}
                  </th>
                ))}
                <th className="px-4 py-2 font-medium">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stores.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2">{s.name}</td>
                  <td className="px-4 py-2">{s.email}</td>
                  <td className="px-4 py-2 max-w-xs truncate">{s.address}</td>
                  <td className="px-4 py-2">{s.rating ?? '—'}</td>
                </tr>
              ))}
              {!loading && stores.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                    No stores found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

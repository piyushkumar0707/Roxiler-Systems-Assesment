import { useEffect, useState } from 'react';
import api from '../../api/client';
import Navbar from '../../components/Navbar';
import { validateName, validateAddress, validateEmail, validatePassword } from '../../utils/validators';

const emptyForm = { name: '', email: '', address: '', password: '', role: 'user' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverMsg, setServerMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { ...filters, sortBy, order } });
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const validate = () => {
    const errs = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };
    setErrors(errs);
    return Object.values(errs).every((v) => !v);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setServerMsg('');
    if (!validate()) return;

    try {
      await api.post('/admin/users', form);
      setForm(emptyForm);
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      setServerMsg(err.response?.data?.message || 'Failed to create user');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold text-slate-900">Users</h1>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md hover:bg-slate-800"
          >
            {showForm ? 'Cancel' : '+ Add user'}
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
              <label className="block text-sm text-slate-600 mb-1">Name (20-60 chars)</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Email</label>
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
              <label className="block text-sm text-slate-600 mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="user">Normal User</option>
                <option value="admin">System Administrator</option>
                <option value="store_owner">Store Owner</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md">Create user</button>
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
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            <option value="user">Normal User</option>
            <option value="admin">Admin</option>
            <option value="store_owner">Store Owner</option>
          </select>
          <button className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md">Filter</button>
        </form>

        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                {['name', 'email', 'address', 'role'].map((col) => (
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
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2">{u.name}</td>
                  <td className="px-4 py-2">{u.email}</td>
                  <td className="px-4 py-2 max-w-xs truncate">{u.address}</td>
                  <td className="px-4 py-2 capitalize">{u.role.replace('_', ' ')}</td>
                  <td className="px-4 py-2">{u.rating ?? '—'}</td>
                </tr>
              ))}
              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No users found.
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

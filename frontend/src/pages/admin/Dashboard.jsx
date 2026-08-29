import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Navbar from '../../components/Navbar';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setStats(res.data));
  }, []);

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers, to: '/admin/users' },
    { label: 'Total Stores', value: stats?.totalStores, to: '/admin/stores' },
    { label: 'Total Ratings', value: stats?.totalRatings, to: null },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-lg font-semibold text-slate-900 mb-6">Admin dashboard</h1>

        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {cards.map((c) => (
            <div key={c.label} className="bg-white border border-slate-200 rounded-lg p-5">
              <p className="text-sm text-slate-500">{c.label}</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">{c.value ?? '—'}</p>
              {c.to && (
                <Link to={c.to} className="text-xs text-slate-600 hover:underline mt-2 inline-block">
                  View all →
                </Link>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <Link
            to="/admin/users"
            className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md hover:bg-slate-800"
          >
            Manage users
          </Link>
          <Link
            to="/admin/stores"
            className="bg-white border border-slate-300 text-slate-800 text-sm px-4 py-2 rounded-md hover:bg-slate-50"
          >
            Manage stores
          </Link>
        </div>
      </div>
    </div>
  );
}

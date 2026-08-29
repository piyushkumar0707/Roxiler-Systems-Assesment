import { useEffect, useState } from 'react';
import api from '../../api/client';
import Navbar from '../../components/Navbar';
import ChangePasswordModal from '../../components/ChangePasswordModal';

export default function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    api
      .get('/store-owner/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold text-slate-900">Your store dashboard</h1>
          <button
            onClick={() => setShowPasswordModal(true)}
            className="text-sm text-slate-600 hover:text-slate-900 underline"
          >
            Update password
          </button>
        </div>

        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        {data && (
          <>
            <div className="bg-white border border-slate-200 rounded-lg p-5 mb-6">
              <h2 className="font-medium text-slate-900">{data.store.name}</h2>
              <p className="text-sm text-slate-500">{data.store.address}</p>
              <p className="text-sm text-slate-600 mt-2">
                Average rating:{' '}
                <span className="font-semibold text-slate-900">
                  {data.averageRating ?? 'No ratings yet'}
                </span>
              </p>
            </div>

            <h3 className="text-sm font-medium text-slate-700 mb-2">Users who rated your store</h3>
            <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
              {data.raters.length === 0 && (
                <p className="text-sm text-slate-500 p-4">No ratings submitted yet.</p>
              )}
              {data.raters.map((r) => (
                <div key={r.userId} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.email}</p>
                  </div>
                  <span className="text-amber-500 font-medium">{r.rating} ★</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
    </div>
  );
}

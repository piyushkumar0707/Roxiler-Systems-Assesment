import { useEffect, useState } from 'react';
import api from '../../api/client';
import Navbar from '../../components/Navbar';
import StarRating from '../../components/StarRating';
import ChangePasswordModal from '../../components/ChangePasswordModal';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/user/stores', {
        params: { name, address, sortBy, order },
      });
      setStores(data.stores);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const handleRate = async (storeId, value) => {
    setSavingId(storeId);
    try {
      await api.post(`/user/stores/${storeId}/rating`, { value });
      setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, myRating: value } : s)));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold text-slate-900">Browse stores</h1>
          <button
            onClick={() => setShowPasswordModal(true)}
            className="text-sm text-slate-600 hover:text-slate-900 underline"
          >
            Update password
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap gap-3 mb-6">
          <input
            placeholder="Search by name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[160px]"
          />
          <input
            placeholder="Search by address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[160px]"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="name">Sort: Name</option>
            <option value="address">Sort: Address</option>
          </select>
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="ASC">Ascending</option>
            <option value="DESC">Descending</option>
          </select>
          <button className="bg-slate-900 text-white text-sm px-4 py-2 rounded-md">Search</button>
        </form>

        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <div className="grid gap-4">
            {stores.map((store) => (
              <div
                key={store.id}
                className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <h3 className="font-medium text-slate-900">{store.name}</h3>
                  <p className="text-sm text-slate-500">{store.address}</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Overall rating:{' '}
                    <span className="font-medium text-slate-700">
                      {store.overallRating ?? 'No ratings yet'}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-1">
                  <span className="text-xs text-slate-400">
                    {store.myRating ? 'Your rating' : 'Rate this store'}
                  </span>
                  <StarRating
                    value={store.myRating || 0}
                    disabled={savingId === store.id}
                    onChange={(val) => handleRate(store.id, val)}
                  />
                </div>
              </div>
            ))}
            {stores.length === 0 && (
              <p className="text-sm text-slate-500">No stores found.</p>
            )}
          </div>
        )}
      </div>

      {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
    </div>
  );
}

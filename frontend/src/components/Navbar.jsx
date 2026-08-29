import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLabels = {
  admin: 'System Administrator',
  user: 'Normal User',
  store_owner: 'Store Owner',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="flex items-center justify-between bg-slate-900 text-white px-6 py-3">
      <div className="font-semibold tracking-tight">Store Rating Platform</div>
      <div className="flex items-center gap-4 text-sm">
        {user && (
          <>
            <span className="text-slate-300">
              {user.name} · <span className="text-slate-400">{roleLabels[user.role]}</span>
            </span>
            <button
              onClick={handleLogout}
              className="bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-md transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

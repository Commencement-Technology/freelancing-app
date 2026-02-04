import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-extrabold tracking-tight text-blue-600">
          FREE<span className="text-gray-900">LANCE</span>
        </Link>
        <div className="space-x-8 flex items-center">
          <Link to="/" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Home</Link>
          {user ? (
            <div className="flex items-center space-x-6">
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{user.role}</span>
                <span className="text-sm font-semibold text-gray-800">{user.fullName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="bg-gray-900 text-white text-sm font-bold px-5 py-2.5 rounded-lg hover:bg-gray-800 transition-all shadow-sm"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-6">
              <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Login</Link>
              <Link
                to="/signup"
                className="bg-blue-600 text-white text-sm font-bold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

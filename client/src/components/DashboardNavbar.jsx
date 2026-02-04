import React from 'react';
import { useNavigate } from 'react-router-dom';

const DashboardNavbar = ({ title }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="ml-64 bg-white shadow-sm border-b border-gray-100 p-4 flex justify-between items-center sticky top-0 z-40 backdrop-blur-md bg-white/80">
      <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">{title}</h2>
      <div className="flex items-center space-x-6">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-bold text-gray-900">{user?.fullName}</p>
          <p className="text-xs font-semibold text-gray-400">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-50 text-red-600 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-red-100 transition-all border border-red-100 active:scale-95"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default DashboardNavbar;

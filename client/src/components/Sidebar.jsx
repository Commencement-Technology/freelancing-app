import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = ({ role }) => {
  
  const freelancerLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Browse Projects', path: '/browse-projects' },
    { name: 'My Bids', path: '/my-bids' },
    { name: 'Messages', path: '/messages' },
    { name: 'Profile', path: '/profile' },
    { name: 'Payments', path: '/payment' },
  ];

  const clientLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Post a Project', path: '/post-project' },
    { name: 'Proposals', path: '/applications' },
    { name: 'Messages', path: '/messages' },
    { name: 'Profile', path: '/profile' },
    { name: 'Payments', path: '/payment' },
  ];

  const adminLinks = [
    { name: 'Admin Dashboard', path: '/dashboard' },
    { name: 'Users Control', path: '/admin' },
    { name: 'Projects Control', path: '/admin' },
    { name: 'Profile', path: '/profile' },
  ];

  let links = role === 'Freelancer' ? freelancerLinks : clientLinks;
  if (role === 'Admin') links = adminLinks;

  return (
    <div className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 p-5 shadow-xl z-50">
      <h1 className="text-2xl font-black mb-10 tracking-tight text-blue-400 px-2">
        FREE<span className="text-white">LANCE</span>
      </h1>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.name}>
            <Link
              to={link.path}
              className="block py-3 px-4 rounded-xl text-gray-300 hover:bg-gray-800 hover:text-blue-400 font-semibold transition-all"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
      <div className="absolute bottom-10 left-0 w-full px-5">
        <div className="p-4 bg-gray-800 rounded-2xl border border-gray-700">
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Signed in as</p>
          <p className="text-sm font-bold text-blue-400 truncate">{role}</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

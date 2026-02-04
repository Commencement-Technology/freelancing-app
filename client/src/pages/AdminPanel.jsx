import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([
    { id: '1', fullName: 'John Doe', email: 'john@example.com', role: 'Freelancer', status: 'Active' },
    { id: '2', fullName: 'Jane Smith', email: 'jane@example.com', role: 'Client', status: 'Active' },
    { id: '3', fullName: 'Bob Wilson', email: 'bob@example.com', role: 'Freelancer', status: 'Blocked' },
  ]);

  const [projects] = useState([
    { id: '1', title: 'E-commerce Website', client: 'Jane Smith', budget: 1200, status: 'Open' },
    { id: '2', title: 'Mobile App', client: 'Alice Brown', budget: 3500, status: 'In Progress' },
  ]);

  const handleDeleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id));
    toast.success('User deleted successfully');
  };

  const handleToggleStatus = (id) => {
    setUsers(users.map(u => 
      u.id === id ? { ...u, status: u.status === 'Active' ? 'Blocked' : 'Active' } : u
    ));
    toast.success('User status updated');
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role="Admin" />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Admin Control Center" />
        
        <main className="p-8">
          <div className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-100">
              <button 
                onClick={() => setActiveTab('users')}
                className={`flex-1 py-4 font-bold transition-all ${activeTab === 'users' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Manage Users
              </button>
              <button 
                onClick={() => setActiveTab('projects')}
                className={`flex-1 py-4 font-bold transition-all ${activeTab === 'projects' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Manage Projects
              </button>
            </div>

            <div className="p-8">
              {activeTab === 'users' ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-gray-100">
                        <th className="pb-4 font-bold text-gray-500 text-sm">Name</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Email</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Role</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Status</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map(user => (
                        <tr key={user.id}>
                          <td className="py-4 font-bold text-gray-800">{user.fullName}</td>
                          <td className="py-4 text-gray-600">{user.email}</td>
                          <td className="py-4 text-gray-600">{user.role}</td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="py-4 text-right space-x-2">
                            <button 
                              onClick={() => handleToggleStatus(user.id)}
                              className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-200 transition-all"
                            >
                              {user.status === 'Active' ? 'Block' : 'Unblock'}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(user.id)}
                              className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-all"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-gray-100">
                        <th className="pb-4 font-bold text-gray-500 text-sm">Project Title</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Client</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Budget</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Status</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {projects.map(project => (
                        <tr key={project.id}>
                          <td className="py-4 font-bold text-gray-800">{project.title}</td>
                          <td className="py-4 text-gray-600">{project.client}</td>
                          <td className="py-4 font-bold text-gray-800">${project.budget}</td>
                          <td className="py-4">
                            <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">
                              {project.status}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <button className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-all">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;

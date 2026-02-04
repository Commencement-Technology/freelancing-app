import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import axios from 'axios';

const ClientDashboard = ({ user }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = user?._id || user?.id;

  useEffect(() => {
    const fetchProjects = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`http://localhost:5000/api/projects/client/${userId}`);
        setProjects(res.data);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [userId]);

  const totalProposals = projects.reduce((acc, p) => acc + p.bids.length, 0);

  const stats = [
    { title: 'Total Projects Posted', value: projects.length.toString(), icon: '📁', color: 'bg-indigo-50 text-indigo-600' },
    { title: 'Active Projects', value: projects.filter(p => p.status === 'Open').length.toString(), icon: '⚡', color: 'bg-green-50 text-green-600' },
    { title: 'Proposals Received', value: totalProposals.toString(), icon: '📩', color: 'bg-blue-50 text-blue-600' },
    { title: 'Payments Made', value: '$0', icon: '💳', color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role="Client" />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Client Dashboard" />
        
        <main className="p-8 max-w-7xl mx-auto">
          <div className="mb-10 flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                Manage Your Projects, {user?.fullName?.split(' ')[0] || 'Client'} 🏢
              </h1>
              <p className="text-gray-500 font-medium">Post projects and collaborate with the best freelancers.</p>
            </div>
            <Link to="/post-project" className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95 text-center">
              + Post New Project
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-2xl mb-4`}>
                  {stat.icon}
                </div>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">{stat.title}</h3>
                <p className="text-3xl font-black text-gray-900">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-6">Recently Posted Projects</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-gray-100">
                        <th className="pb-4 font-bold text-gray-400 uppercase text-xs tracking-wider">Project Title</th>
                        <th className="pb-4 font-bold text-gray-400 uppercase text-xs tracking-wider text-center">Proposals</th>
                        <th className="pb-4 font-bold text-gray-400 uppercase text-xs tracking-wider text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {loading ? (
                        <tr><td colSpan="3" className="text-center py-4">Loading...</td></tr>
                      ) : projects.slice(0, 5).map((project) => (
                        <tr key={project._id} className="group hover:bg-gray-50 transition-colors">
                          <td className="py-5 pr-4">
                            <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{project.title}</h4>
                            <p className="text-sm text-gray-500 font-medium">Budget: ${project.budget}</p>
                          </td>
                          <td className="py-5 text-center">
                            <span className="font-bold text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">{project.bids.length}</span>
                          </td>
                          <td className="py-5 text-center">
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold uppercase">{project.status}</span>
                          </td>
                        </tr>
                      ))}
                      {projects.length === 0 && !loading && (
                        <tr><td colSpan="3" className="text-center py-10 text-gray-400 font-bold">No projects posted yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Freelancer Applications</h2>
                  <Link to="/applications" className="text-sm font-bold text-blue-600 hover:underline">View All</Link>
                </div>
                <div className="space-y-6">
                  {projects.flatMap(p => p.bids).slice(0, 2).map((bid, index) => (
                    <div key={index} className="flex items-center gap-6 p-6 border border-gray-100 rounded-2xl hover:border-blue-200 transition-all">
                      <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl font-bold text-blue-600">
                        {bid.freelancer?.fullName?.charAt(0) || 'F'}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <h4 className="font-bold text-gray-900 text-lg">{bid.freelancer?.fullName}</h4>
                          <span className="font-bold text-blue-600">${bid.amount}</span>
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2 font-medium">
                          "{bid.proposal}"
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Link to="/applications" className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 text-center">View</Link>
                        <Link to="/messages" className="px-6 py-2 bg-gray-100 text-center text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 transition-all">Message</Link>
                      </div>
                    </div>
                  ))}
                  {projects.every(p => p.bids.length === 0) && !loading && (
                    <p className="text-gray-400 font-bold text-center py-4">No applications received yet.</p>
                  )}
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <section className="bg-gray-900 p-8 rounded-3xl shadow-xl text-white">
                <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
                <div className="space-y-3">
                  <Link to="/post-project" className="block w-full text-center py-3.5 px-4 bg-white text-gray-900 hover:bg-gray-100 rounded-xl font-bold transition-all shadow-lg active:scale-95">
                    🚀 Create New Brief
                  </Link>
                  <button className="w-full py-3.5 px-4 bg-gray-800 hover:bg-gray-700 rounded-xl text-left font-bold transition-all border border-gray-700">
                    🔍 Find Top Freelancers
                  </button>
                  <button className="w-full py-3.5 px-4 bg-gray-800 hover:bg-gray-700 rounded-xl text-left font-bold transition-all border border-gray-700">
                    💬 View All Messages
                  </button>
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-4">Account Health</h2>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-bold mb-1">
                    <span className="text-gray-400 uppercase tracking-widest">Profile Completion</span>
                    <span className="text-blue-600">85%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                    <div className="bg-blue-600 h-full w-[85%] rounded-full shadow-lg shadow-blue-100"></div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ClientDashboard;

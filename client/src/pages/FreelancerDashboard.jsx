import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import axios from 'axios';

const FreelancerDashboard = ({ user }) => {
  const userId = user?._id || user?.id;
  const [bids, setBids] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPayments, setLoadingPayments] = useState(true);

  useEffect(() => {
    const fetchBids = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/projects/freelancer/${userId}`);
        setBids(res.data);
      } catch (error) {
        console.error('Error fetching bids:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBids();
  }, [userId]);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/payments/freelancer/${userId}`);
        setPayments(res.data);
      } catch (error) {
        console.error('Error fetching payments:', error);
      } finally {
        setLoadingPayments(false);
      }
    };
    if (userId) fetchPayments();
  }, [userId]);

  const handleCompleteMilestone = async (projectId, milestoneId) => {
    try {
      await axios.post(`http://localhost:5000/api/projects/${projectId}/milestones/${milestoneId}/complete`, {
        freelancerId: userId
      });
      const res = await axios.get(`http://localhost:5000/api/payments/freelancer/${userId}`);
      setPayments(res.data);
    } catch (error) {
      console.error('Error completing milestone:', error);
    }
  };

  const releasedTotal = payments
    .filter(p => p.status === 'Released')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const stats = [
    { title: 'Total Projects Applied', value: bids.length.toString(), icon: '📝', color: 'bg-blue-50 text-blue-600' },
    { title: 'Active Bids', value: bids.filter(b => b.status === 'Open').length.toString(), icon: '⏳', color: 'bg-amber-50 text-amber-600' },
    { title: 'Ongoing Projects', value: bids.filter(b => b.status === 'In Progress').length.toString(), icon: '🚀', color: 'bg-green-50 text-green-600' },
    { title: 'Earnings', value: `$${releasedTotal}`, icon: '💰', color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role="Freelancer" />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Freelancer Dashboard" />
        
        <main className="p-8 max-w-7xl mx-auto">
          <div className="mb-10">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              Welcome back, {user?.fullName.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-500 font-medium">Here's what's happening with your projects today.</p>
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
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-8">
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-6 flex justify-between items-center">
                  Recent Projects Applied
                  <Link to="/my-bids" className="text-sm text-blue-600 font-bold hover:underline">View All</Link>
                </h2>
                <div className="space-y-4">
                  {loading ? <p>Loading...</p> : bids.slice(0, 3).map((bid) => (
                    <div key={bid.projectId} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-colors cursor-pointer">
                      <div>
                        <h4 className="font-bold text-gray-900">{bid.projectTitle}</h4>
                        <p className="text-sm text-gray-500 font-medium">Applied {new Date(bid.myBid.createdAt).toLocaleDateString()} • ${bid.myBid.amount}</p>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold uppercase">{bid.status}</span>
                    </div>
                  ))}
                  {bids.length === 0 && !loading && <p className="text-gray-400">No applications yet.</p>}
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-6">Recommended Projects</h2>
                <div className="space-y-4">
                  {[1, 2].map((item) => (
                    <div key={item} className="p-6 bg-white border border-gray-100 rounded-2xl hover:shadow-lg transition-all border-l-4 border-l-blue-600">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-bold text-lg text-gray-900">React Specialist Needed for FinTech App</h4>
                        <span className="text-green-600 font-bold text-lg">$3,500</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2 font-medium">
                        Looking for an experienced React developer to help us scale our existing financial platform. Must have experience with high-performance dashboards...
                      </p>
                      <div className="flex gap-2">
                        {['React', 'TypeScript', 'Tailwind'].map(tag => (
                          <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold">{tag}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-6">Milestones</h2>
                <div className="space-y-4">
                  {loadingPayments ? (
                    <p>Loading milestones...</p>
                  ) : payments.length === 0 ? (
                    <p className="text-gray-400">No funded milestones yet.</p>
                  ) : payments.map((p) => (
                    <div key={p._id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900">{p.title}</p>
                        <p className="text-sm text-gray-500">{p.project?.title}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-lg text-xs font-bold ${p.status === 'Released' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {p.status}
                        </span>
                        {p.status !== 'Released' && (
                          <button
                            onClick={() => handleCompleteMilestone(p.project?._id, p.milestoneId)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all"
                          >
                            Mark Complete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sidebar Actions */}
            <div className="space-y-8">
              <section className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl text-white">
                <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <Link 
                    to="/browse-projects"
                    className="w-full py-3 px-4 bg-white/10 hover:bg-white/20 rounded-xl text-left font-bold transition-all border border-white/10 block"
                  >
                    🔍 Browse New Projects
                  </Link>
                  <Link 
                    to="/my-bids"
                    className="w-full py-3 px-4 bg-white/10 hover:bg-white/20 rounded-xl text-left font-bold transition-all border border-white/10 block"
                  >
                    📝 View My Bids
                  </Link>
                  <Link 
                    to="/messages"
                    className="w-full py-3 px-4 bg-white/10 hover:bg-white/20 rounded-xl text-left font-bold transition-all border border-white/10 block"
                  >
                    💬 Check Messages
                  </Link>
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-4">Earnings Graph</h2>
                <div className="h-40 bg-gray-50 rounded-2xl flex items-center justify-center border border-dashed border-gray-200">
                  <span className="text-gray-400 font-bold text-sm">Analytics coming soon</span>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default FreelancerDashboard;

import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import axios from 'axios';

const MyBids = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?._id || user?.id;
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted': return 'text-green-600 bg-green-50';
      case 'Rejected': return 'text-red-600 bg-red-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role="Freelancer" />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="My Bids" />
        
        <main className="p-8 max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Submitted Proposals</h2>
          
          <div className="grid grid-cols-1 gap-4">
            {loading ? (
               <div className="text-center py-10">Loading your bids...</div>
            ) : bids.map((bid) => (
              <div key={bid.projectId} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-md transition-all">
                <div className="mb-4 md:mb-0">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{bid.projectTitle}</h3>
                  <p className="text-sm text-gray-500 font-medium">Submitted on {new Date(bid.myBid.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-right">
                    <p className="text-xl font-black text-blue-600">${bid.myBid.amount}</p>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-tighter">My Bid</p>
                  </div>
                  
                  <span className={`px-4 py-2 rounded-xl text-sm font-bold ${getStatusColor(bid.status)}`}>
                    {bid.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {!loading && bids.length === 0 && (
            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
              <p className="text-gray-500 font-bold">You haven't submitted any bids yet.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyBids;

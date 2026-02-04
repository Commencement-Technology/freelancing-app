import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Applications = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?._id || user?.id;
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/projects/client/${userId}`);
        setProjects(res.data);
      } catch (error) {
        console.error('Error fetching applications:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [userId]);

  const handleAccept = async (projectId, freelancerId) => {
    if (!freelancerId) {
      toast.error('Freelancer not found for this bid');
      return;
    }
    try {
      let res;
      try {
        res = await axios.post(`http://localhost:5000/api/projects/${projectId}/accept-bid`, {
          freelancerId: freelancerId
        });
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`http://localhost:5000/api/projects/accept-bid/${projectId}`, {
            freelancerId: freelancerId
          });
        } else {
          throw err;
        }
      }
      toast.success('Bid accepted successfully!');
      if (res?.data?.conversationId) {
        navigate(`/messages?conversationId=${res.data.conversationId}`);
      }
    } catch (error) {
      console.error('Error accepting bid:', error);
      toast.error(error.response?.data?.message || 'Failed to accept bid');
    }
  };

  const handleReject = () => {
    toast.error('Bid rejected');
  };

  const handleChat = async (freelancerId) => {
    try {
      const res = await axios.post('http://localhost:5000/api/chat/conversations', {
        senderId: userId,
        receiverId: freelancerId
      });
      navigate(`/messages?conversationId=${res.data._id}`);
    } catch (error) {
      console.error('Failed to start chat:', error);
      toast.error('Failed to start chat');
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role="Client" />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Project Applications" />
        
        <main className="p-8 max-w-5xl mx-auto">
          {loading ? (
            <div className="text-center py-20">Loading applications...</div>
          ) : projects.length > 0 ? (
            projects.map((project) => (
              <div key={project._id} className="mb-12">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Applications for "{project.title}"</h2>
                  <p className="text-gray-500">Review and hire the best freelancer for your project.</p>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  {project.bids.length > 0 ? project.bids.map((bid) => (
                    <div key={bid._id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center hover:shadow-md transition-all">
                      <div className="flex items-center gap-6 flex-1">
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl font-bold text-blue-600">
                          {bid.freelancer?.fullName?.charAt(0) || 'F'}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            {bid.freelancer?.fullName}
                          </h3>
                          <p className="text-sm text-gray-500 font-medium mb-2">{bid.proposal.substring(0, 100)}...</p>
                          <div className="flex gap-4 text-sm font-bold">
                            <span className="text-blue-600">Bid: ${bid.amount}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 mt-4 md:mt-0">
                        <button 
                          onClick={() => handleAccept(project._id, bid.freelancer?._id || bid.freelancer)}
                          className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 active:scale-95"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => handleReject(bid._id)}
                          className="bg-red-50 text-red-600 px-6 py-2 rounded-xl font-bold hover:bg-red-100 transition-all active:scale-95 border border-red-100"
                        >
                          Reject
                        </button>
                        <button 
                          onClick={() => handleChat(bid.freelancer?._id)}
                          className="bg-gray-100 text-gray-600 px-6 py-2 rounded-xl font-bold hover:bg-gray-200 transition-all active:scale-95 border border-gray-200"
                        >
                          Chat
                        </button>
                      </div>
                    </div>
                  )) : (
                    <div className="p-10 bg-gray-50 rounded-3xl text-center border-2 border-dashed border-gray-200">
                      <p className="text-gray-400 font-bold">No bids yet for this project.</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white p-20 rounded-3xl shadow-sm border border-gray-100 text-center">
              <p className="text-gray-400 font-bold text-xl">No projects posted yet.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Applications;

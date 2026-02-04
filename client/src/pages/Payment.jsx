import React, { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import toast from 'react-hot-toast';
import axios from 'axios';

const Payment = () => {
  const [user] = useState(JSON.parse(localStorage.getItem('user')) || {});
  const userId = user?._id || user?.id;
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('Stripe');
  const [projects, setProjects] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    const fetchClientData = async () => {
      if (!userId) return;
      try {
        const [projectsRes, paymentsRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/projects/client/${userId}`),
          axios.get(`http://localhost:5000/api/payments/client/${userId}`)
        ]);
        const activeProjects = projectsRes.data.filter(p => p.assignedFreelancer);
        setProjects(activeProjects);
        setPayments(paymentsRes.data);
      } catch (error) {
        console.error('Error loading payments:', error);
      }
    };
    fetchClientData();
  }, [userId]);

  const selectedProject = useMemo(
    () => projects.find(p => p._id === selectedProjectId),
    [projects, selectedProjectId]
  );

  const handlePayment = async () => {
    if (!selectedProjectId || !milestoneTitle || !amount) {
      toast.error('Please select a project and fill all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/payments', {
        projectId: selectedProjectId,
        clientId: userId,
        title: milestoneTitle,
        amount: Number(amount),
        method: selectedMethod
      });
      toast.success(`Payment of $${res.data.amount} recorded`);
      setPayments(prev => [res.data, ...prev]);
      setMilestoneTitle('');
      setAmount('');
    } catch (error) {
      console.error('Payment failed:', error);
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (!selectedProjectId) return;
    try {
      const res = await axios.post(`http://localhost:5000/api/projects/${selectedProjectId}/complete`, {
        clientId: userId
      });
      setProjects(prev => prev.map(p => p._id === selectedProjectId ? res.data.project : p));
      toast.success('Project marked as completed');
    } catch (error) {
      console.error('Failed to complete project:', error);
      toast.error(error.response?.data?.message || 'Failed to complete project');
    }
  };

  const total = amount ? Number(amount) * 1.05 : 0;

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role={user.role} />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Payments & Billing" />
        
        <main className="p-8 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              <section className="bg-white p-8 rounded-3xl shadow-md border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Make a Payment</h2>
                <div className="space-y-6">
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <p className="text-sm text-blue-600 font-medium mb-1">Pending Milestone</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <select
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl bg-white"
                      >
                        <option value="">Select a project</option>
                        {projects.map(p => (
                          <option key={p._id} value={p._id}>{p.title}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Milestone title"
                        value={milestoneTitle}
                        onChange={(e) => setMilestoneTitle(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl bg-white"
                      />
                    </div>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="number"
                        placeholder="Amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl bg-white"
                      />
                      <div className="p-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-600 font-medium">
                        {selectedProject?.assignedFreelancer
                          ? `Freelancer: ${selectedProject.assignedFreelancer.fullName || 'Assigned'}`
                          : 'Assign a freelancer first'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setSelectedMethod('Stripe')}
                      className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${selectedMethod === 'Stripe' ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-blue-200'}`}
                    >
                      <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-xs">STRIPE</div>
                      <span className="font-bold text-gray-700">Stripe</span>
                    </button>
                    <button 
                      onClick={() => setSelectedMethod('Razorpay')}
                      className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${selectedMethod === 'Razorpay' ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-blue-200'}`}
                    >
                      <div className="w-12 h-12 bg-blue-400 rounded-xl flex items-center justify-center text-white font-bold text-xs">RAZOR</div>
                      <span className="font-bold text-gray-700">Razorpay</span>
                    </button>
                  </div>

                  {selectedProject && selectedProject.status !== 'Completed' && (
                    <button
                      onClick={handleMarkCompleted}
                      className="w-full bg-gray-900 text-white py-3 rounded-2xl font-bold hover:bg-gray-800 transition-all"
                    >
                      Mark Project Completed
                    </button>
                  )}

                  <button 
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : `Pay $${amount || '0'} via ${selectedMethod}`}
                  </button>
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl shadow-md border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Payment History</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-gray-100">
                        <th className="pb-4 font-bold text-gray-500 text-sm">Project</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Date</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Amount</th>
                        <th className="pb-4 font-bold text-gray-500 text-sm">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {payments.map(item => (
                        <tr key={item._id}>
                          <td className="py-4 font-bold text-gray-800">{item.project?.title || 'Project'}</td>
                          <td className="py-4 text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                          <td className="py-4 font-bold text-gray-800">${item.amount}</td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.status === 'Released' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-700'}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-medium opacity-80 mb-8">Current Balance</h3>
                  <p className="text-4xl font-bold mb-8">$1,240.50</p>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs opacity-60 uppercase tracking-widest">Card Holder</p>
                      <p className="font-bold">{user.fullName}</p>
                    </div>
                    <div className="w-12 h-8 bg-white/20 rounded-md backdrop-blur-sm"></div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-4">Payment Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-bold text-gray-800">${amount || '0.00'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Platform Fee (5%)</span>
                    <span className="font-bold text-gray-800">${amount ? (Number(amount) * 0.05).toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="border-t border-gray-50 pt-3 flex justify-between">
                    <span className="font-bold text-gray-800">Total</span>
                    <span className="font-bold text-blue-600 text-xl">${total ? total.toFixed(2) : '0.00'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Payment;

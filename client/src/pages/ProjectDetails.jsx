import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import toast from 'react-hot-toast';
import axios from 'axios';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?._id || user?.id;
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [proposal, setProposal] = useState('');
  const [price, setPrice] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/projects/${id}`);
        setProject(res.data);
      } catch (error) {
        console.error('Error fetching project:', error);
        toast.error('Failed to load project details');
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!proposal || !price) {
      toast.error('Please fill in required fields');
      return;
    }
    if (!userId) {
      toast.error('Please sign in again to submit a proposal');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await axios.post(`http://localhost:5000/api/projects/${id}/bid`, {
        freelancerId: userId,
        amount: price,
        proposal: proposal
      });
      toast.success('Proposal submitted successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to submit proposal');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;
  if (!project) return <div className="text-center py-20">Project not found</div>;

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role={user.role} />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Project Details" />
        
        <main className="p-8 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Project Info */}
            <div className="lg:col-span-2 space-y-8">
              <section className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">
                      {project.category}
                    </span>
                    <h1 className="text-3xl font-black text-gray-900 leading-tight">
                      {project.title}
                    </h1>
                  </div>
                </div>

                <div className="prose prose-blue max-w-none text-gray-600 font-medium leading-relaxed mb-10">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Description</h3>
                  <p>{project.description}</p>
                </div>

                <div className="border-t border-gray-50 pt-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Required Skills</h3>
                  <div className="flex flex-wrap gap-3">
                    {project.requiredSkills.map(skill => (
                      <span key={skill} className="px-4 py-2 bg-gray-50 text-gray-700 rounded-xl text-sm font-bold border border-gray-100">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </section>

              {/* Proposal Form (Only show for freelancers) */}
              {user.role === 'Freelancer' && (
                <section className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                  <h2 className="text-2xl font-black text-gray-900 mb-8">Submit Your Proposal</h2>
                  <form onSubmit={handleApply} className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">
                        Cover Letter / Proposal
                      </label>
                      <textarea 
                        className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all font-medium h-48"
                        placeholder="Explain why you are the best fit for this project..."
                        value={proposal}
                        onChange={(e) => setProposal(e.target.value)}
                      ></textarea>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">
                          Expected Price ($)
                        </label>
                        <input 
                          type="number"
                          className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all font-bold"
                          placeholder="e.g. 450"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">
                          Delivery Time
                        </label>
                        <input 
                          type="text"
                          className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all font-bold"
                          placeholder="e.g. 5 days"
                          value={deliveryTime}
                          onChange={(e) => setDeliveryTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-blue-600 text-white py-4 rounded-2xl text-lg font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95 disabled:opacity-70"
                    >
                      {isSubmitting ? 'Submitting...' : 'Apply Now / Submit Bid'}
                    </button>
                  </form>
                </section>
              )}
            </div>

            {/* Right Column: Sidebar Info */}
            <div className="space-y-8">
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="space-y-6">
                  <div>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Budget</p>
                    <p className="text-3xl font-black text-blue-600">${project.budget}</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Deadline</p>
                    <p className="text-lg font-bold text-gray-800">{project.deadline}</p>
                  </div>
                  <div className="pt-6 border-t border-gray-50">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">About Client</p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-xl font-bold text-indigo-600">
                        {project.client?.fullName?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{project.client?.fullName}</p>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-tight">Verified Client</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-gray-900 p-8 rounded-3xl shadow-xl text-white">
                <h3 className="text-xl font-bold mb-4">Safety Tips</h3>
                <ul className="space-y-4 text-sm font-medium text-gray-400">
                  <li className="flex gap-3">
                    <span className="text-blue-400">✔</span>
                    Never share contact info before hiring
                  </li>
                  <li className="flex gap-3">
                    <span className="text-blue-400">✔</span>
                    Always use platform for payments
                  </li>
                  <li className="flex gap-3">
                    <span className="text-blue-400">✔</span>
                    Report suspicious behavior
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProjectDetails;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import axios from 'axios';

const BrowseProjects = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/projects');
        setProjects(res.data);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          project.requiredSkills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'All' || project.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role="Freelancer" />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="Browse Projects" />
        
        <main className="p-8 max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-4">Find Your Next Gig</h1>
            
            {/* Search and Filters */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input 
                  type="text"
                  placeholder="Search by title or skill..."
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-4">
                <select 
                  className="p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-600 bg-white"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Web">Web</option>
                  <option value="Mobile">Mobile</option>
                  <option value="AI">AI</option>
                  <option value="Design">Design</option>
                </select>
              </div>
            </div>
          </div>

          {/* Project List */}
          <div className="grid grid-cols-1 gap-6">
            {loading ? (
               <div className="text-center py-20 font-bold text-gray-400">Loading projects...</div>
            ) : filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <div key={project._id} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                        {project.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 mb-4 md:mb-0">
                        <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                          {project.category}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-blue-600">${project.budget}</p>
                      <p className="text-sm text-gray-400 font-bold uppercase tracking-tighter">Budget</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-6 font-medium leading-relaxed">
                    {project.description}
                  </p>

                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-t border-gray-50 pt-6">
                    <div className="flex gap-2">
                      {project.requiredSkills.map(skill => (
                        <span key={skill} className="px-3 py-1 bg-gray-50 text-gray-600 border border-gray-100 rounded-lg text-xs font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <Link 
                      to={`/projects/${project._id}`}
                      className="w-full md:w-auto text-center bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white p-20 rounded-3xl shadow-sm border border-gray-100 text-center">
                <div className="text-5xl mb-4 text-gray-200">🔍</div>
                <h3 className="text-xl font-bold text-gray-400">No projects found matching your search.</h3>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default BrowseProjects;

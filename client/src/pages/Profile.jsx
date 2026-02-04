import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';
import toast from 'react-hot-toast';

const Profile = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || {});
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...user });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSkillsChange = (e) => {
    setFormData({ ...formData, skills: e.target.value.split(',').map(s => s.trim()) });
  };

  const handleSave = () => {
    // Simulate save
    localStorage.setItem('user', JSON.stringify(formData));
    setUser(formData);
    setIsEditing(false);
    toast.success('Profile updated successfully!');
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role={user.role} />
      <div className="flex-1 ml-64">
        <DashboardNavbar title="My Profile" />
        
        <main className="p-8 max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
            <div className="px-8 pb-8">
              <div className="relative flex justify-between items-end -mt-12 mb-6">
                <div className="flex items-end gap-6">
                  <div className="w-32 h-32 rounded-3xl bg-white p-2 shadow-lg">
                    <img 
                      src={`https://ui-avatars.com/api/?name=${user.fullName}&background=random&size=128`} 
                      alt="Profile" 
                      className="w-full h-full rounded-2xl object-cover"
                    />
                  </div>
                  <div className="mb-2">
                    <h1 className="text-3xl font-bold text-gray-800">{user.fullName}</h1>
                    <p className="text-gray-500 font-medium">{user.role}</p>
                  </div>
                </div>
                <button 
                  onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 mb-2"
                >
                  {isEditing ? 'Save Profile' : 'Edit Profile'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-8">
                  <section>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">About</h2>
                    {isEditing ? (
                      <textarea 
                        name="bio"
                        value={formData.bio || ''}
                        onChange={handleChange}
                        className="w-full p-4 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="4"
                        placeholder="Tell us about yourself..."
                      />
                    ) : (
                      <p className="text-gray-600 leading-relaxed">
                        {user.bio || 'No bio provided yet.'}
                      </p>
                    )}
                  </section>

                  {user.role === 'Freelancer' ? (
                    <>
                      <section>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Skills</h2>
                        {isEditing ? (
                          <input 
                            type="text"
                            value={formData.skills?.join(', ') || ''}
                            onChange={handleSkillsChange}
                            className="w-full p-4 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="React, Node.js, UI Design (comma separated)"
                          />
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {user.skills?.length > 0 ? user.skills.map((skill, index) => (
                              <span key={index} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-bold">
                                {skill}
                              </span>
                            )) : <p className="text-gray-500">No skills listed.</p>}
                          </div>
                        )}
                      </section>

                      <section>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Portfolio</h2>
                        <div className="grid grid-cols-2 gap-4">
                          {user.portfolio?.length > 0 ? user.portfolio.map((item, index) => (
                            <div key={index} className="group relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                              <img src={item.imageUrl || 'https://via.placeholder.com/300x200'} alt={item.title} className="w-full h-40 object-cover" />
                              <div className="p-3 bg-white">
                                <h3 className="font-bold text-gray-800">{item.title}</h3>
                              </div>
                            </div>
                          )) : (
                            <div className="col-span-2 p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-center">
                              <p className="text-gray-500 italic">Portfolio is empty</p>
                            </div>
                          )}
                        </div>
                      </section>
                    </>
                  ) : (
                    <>
                      <section>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Company Details</h2>
                        {isEditing ? (
                          <input 
                            type="text"
                            name="companyName"
                            value={formData.companyName || ''}
                            onChange={handleChange}
                            className="w-full p-4 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Company Name"
                          />
                        ) : (
                          <div className="p-4 bg-gray-50 rounded-2xl">
                            <p className="text-gray-700 font-bold">{user.companyName || 'Not specified'}</p>
                          </div>
                        )}
                      </section>

                      <section>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Posted Projects</h2>
                        <div className="space-y-4">
                          <p className="text-gray-500 italic">No projects posted yet.</p>
                        </div>
                      </section>
                    </>
                  )}
                </div>

                <div className="space-y-8">
                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Stats</h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-500">Rating</p>
                        <div className="flex items-center gap-1">
                          <span className="text-xl font-bold text-gray-800">{user.rating || 0}</span>
                          <span className="text-yellow-400">★</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Reviews</p>
                        <p className="text-xl font-bold text-gray-800">{user.reviews?.length || 0}</p>
                      </div>
                      {user.role === 'Freelancer' && (
                        <div>
                          <p className="text-sm text-gray-500">Experience</p>
                          {isEditing ? (
                            <input 
                              type="text"
                              name="experience"
                              value={formData.experience || ''}
                              onChange={handleChange}
                              className="w-full p-2 border border-gray-200 rounded-xl"
                            />
                          ) : (
                            <p className="text-gray-800 font-bold">{user.experience || 'Entry level'}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                    <h3 className="text-lg font-bold text-blue-800 mb-2">Verified Profile</h3>
                    <p className="text-sm text-blue-600">This account is verified and trusted by our community.</p>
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

export default Profile;

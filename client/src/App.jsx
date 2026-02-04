import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import FreelancerDashboard from './pages/FreelancerDashboard';
import ClientDashboard from './pages/ClientDashboard';
import BrowseProjects from './pages/BrowseProjects';
import ProjectDetails from './pages/ProjectDetails';
import PostProject from './pages/PostProject';
import MyBids from './pages/MyBids';
import Applications from './pages/Applications';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import Payment from './pages/Payment';
import AdminPanel from './pages/AdminPanel';

// Protected Route Component
const ProtectedDashboard = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  if (user.role === 'Admin') {
    return <AdminPanel />;
  }

  return user.role === 'Freelancer' ? (
    <FreelancerDashboard user={user} />
  ) : (
    <ClientDashboard user={user} />
  );
};

function App() {
  return (
    <Router>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        {/* Main Site Routes */}
        <Route
          path="*"
          element={
            <>
              <Navbar />
              <div className="bg-gray-50 min-h-screen">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  {/* Catch-all for sub-routes if needed, or just specific ones */}
                </Routes>
              </div>
            </>
          }
        />
        {/* Dashboard Route (No Global Navbar) */}
        <Route path="/dashboard" element={<ProtectedDashboard />} />
        <Route path="/post-project" element={<PostProject />} />
        <Route path="/my-bids" element={<MyBids />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/browse-projects" element={<BrowseProjects />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
      </Routes>
    </Router>
  );
}

export default App;

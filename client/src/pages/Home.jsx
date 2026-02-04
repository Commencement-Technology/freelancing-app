import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <div className="relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] opacity-50"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          <span className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-wider text-blue-600 uppercase bg-blue-50 rounded-full">
            The Future of Work is Here
          </span>
          <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-8">
            Connect with World-Class <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Freelance Talent</span>
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed mb-12 px-4">
            The most reliable platform to hire experts for your next project or find meaningful freelance work that matches your skills.
          </p>
          
          {!user ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link
                to="/signup"
                className="w-full sm:w-auto bg-blue-600 text-white px-10 py-4 rounded-xl text-lg font-bold hover:bg-blue-700 transition-all shadow-xl hover:shadow-blue-200 hover:-translate-y-1 active:scale-95"
              >
                Start Hiring
              </Link>
              <Link
                to="/signup"
                className="w-full sm:w-auto bg-gray-900 text-white px-10 py-4 rounded-xl text-lg font-bold hover:bg-gray-800 transition-all shadow-xl hover:-translate-y-1 active:scale-95"
              >
                Find Work
              </Link>
            </div>
          ) : (
            <div className="inline-flex items-center gap-4 p-2 pl-6 pr-2 bg-white rounded-2xl border border-gray-100 shadow-xl">
              <span className="text-gray-600 font-medium">
                Welcome back, <span className="text-gray-900 font-bold">{user.fullName}</span>
              </span>
              <div className="h-8 w-[1px] bg-gray-100 mx-2"></div>
              <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-bold text-sm">
                {user.role} Dashboard
              </span>
            </div>
          )}
        </div>

        {/* Feature Grid placeholder */}
        <div className="mt-32 grid md:grid-cols-3 gap-8">
          {[
            { title: "Secure Payments", desc: "Our escrow system ensures you get paid for every task.", icon: "🛡️" },
            { title: "Quality Talent", desc: "Verified professionals from all over the world.", icon: "✨" },
            { title: "24/7 Support", desc: "We're here to help you at every step of your journey.", icon: "💬" }
          ].map((feature, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-4xl mb-6">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;

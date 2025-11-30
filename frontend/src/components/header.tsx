 

import React from 'react';
import { Send, FileText } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const location = useLocation();
  const isFormPage = location.pathname === '/';

  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center">
              <img 
                src="/logo.png"
                alt="Company Logo" 
                className="h-8 w-auto mr-3"
              />
 
            </Link>
          </div>

          
          <nav className="flex space-x-4">
            <Link 
              to="/" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition duration-150 ${
                isFormPage 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Send className="w-4 h-4 mr-1 inline-block" /> Form
            </Link>
            <Link 
              to="/submissions" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition duration-150 ${
                !isFormPage 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <FileText className="w-4 h-4 mr-1 inline-block" /> Submissions
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
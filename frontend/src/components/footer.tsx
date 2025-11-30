import React from 'react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left border-t border-gray-700 pt-4">
          <p className="text-gray-400 text-sm order-2 md:order-1 mt-3 md:mt-0">
            &copy; {currentYear} Matbook. All Rights Reserved.
          </p>
          <div className="flex space-x-4 order-1 md:order-2">
            <a href="#" className="text-gray-400 hover:text-white transition duration-150 text-sm">Privacy</a>
            <a href="#" className="text-gray-400 hover:text-white transition duration-150 text-sm">Terms</a>
            <a href="#" className="text-gray-400 hover:text-white transition duration-150 text-sm">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
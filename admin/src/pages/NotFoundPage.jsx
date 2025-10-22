import React from 'react';
import notfound_img from "../assets/notfound.png"
const NotFoundPage = () => {
  return (
    <div className="min-h-screen font-nunito bg-gradient-to-br from-blue-50 to-purple-50 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Emoji */}
        <div className="text-8xl mb-2">
          <img  className='w-[400px] m-auto' src={notfound_img} alt="" />
        </div>
        
        {/* 404 Text */}
        
        {/* Title */}
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Oops! Page Not Found</h2>
        
        {/* Description */}
        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist or has been moved. 
          Let's get you back on track!
        </p>
        
        {/* Home Button */}
        <a 
          href="/" 
          className="inline-block bg-theme_color text-white font-medium py-3 px-6 rounded-[5px] transition duration-300 shadow-md hover:shadow-lg"
        >
          Go Back Home
        </a>
      </div>
    </div>
  );
};

export default NotFoundPage;
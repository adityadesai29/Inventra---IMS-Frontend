import React from 'react'

function Footer() {
  return (
    <footer className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-inner">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between">
        
        {/* Left Side */}
        <p className="text-sm">
          © {new Date().getFullYear()} <span className="font-semibold">Inventra</span>. All rights reserved.
        </p>

        {/* Right Side (optional links) */}
        <div className="flex space-x-4 mt-2 sm:mt-0">
          <a href="#" className="text-sm hover:underline hover:text-yellow-300 transition">Privacy</a>
          <a href="#" className="text-sm hover:underline hover:text-yellow-300 transition">Terms</a>
          <a href="#" className="text-sm hover:underline hover:text-yellow-300 transition">Contact</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
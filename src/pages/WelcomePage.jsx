import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import heroImage from '../assets/inventory.jpg'

function WelcomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center px-0 py-10">
        <div className="max-w-6xl w-full text-center mx-auto px-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900">Welcome to Inventra</h1>

          <div className="mt-6 max-w-3xl mx-auto transition-colors hover:bg-yellow-50 rounded-md px-3 py-2">
            <p className="text-gray-700 text-base sm:text-lg md:text-xl leading-relaxed">
              Inventra helps you track products, orders, suppliers, and sales with ease.
            </p>
          </div>
        </div>

        {/* Full-bleed image */}
        <div className="w-full mt-8">
          <img
            src={heroImage}
            alt="Inventra illustration"
            className="w-full h-auto object-cover max-h-[70vh]"
          />
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default WelcomePage

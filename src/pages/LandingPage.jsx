import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

function LandingPage() {
  const [activeFeature, setActiveFeature] = useState(0)

  const features = [
    { icon: <i class="fa-solid fa-robot"></i>, title: 'AI-Powered Analysis', desc: 'Smart detection of clothing attributes' },
    { icon: <i class="fa-solid fa-shirt"></i>, title: 'Smart Recommendations', desc: 'Get perfect outfit suggestions instantly' },
    { icon: <i class="fa-solid fa-cloud-meatball"></i>, title: 'Weather-Aware', desc: 'Outfits tailored to current conditions' },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background-surface to-background overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float-delayed"></div>
      </div>

      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        {/* Animated Logo */}
        <div className="inline-block mb-8 animate-bounce-slow">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/50 transform hover:scale-110 transition-transform duration-300">
            <span className="text-4xl">✨</span>
          </div>
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-6 animate-fadeInUp">
          <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-gradient">
            Your Personal
          </span>
          <br />
          <span className="text-text-primary">Style Assistant</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl sm:text-2xl text-text-secondary max-w-3xl mx-auto mb-12 animate-fadeInUp animation-delay-200">
          Upload your wardrobe, get AI-powered outfit recommendations tailored to weather, occasion, and your unique style
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20 animate-fadeInUp animation-delay-400">
          <Link
            to="/register"
            className="group relative px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-xl overflow-hidden shadow-2xl shadow-primary/50 hover:shadow-primary/70 transition-all duration-300 transform hover:scale-105"
          >
            <span className="relative z-10 flex items-center space-x-2 bg-gradient-to-r from-primary to-secondary">
              <span>Get Started Free</span>
              <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-primary-dark to-secondary-dark opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </Link>

          <Link
            to="/login"
            className="px-8 py-4 bg-background-surface border-2 border-gray-700 text-text-primary font-semibold rounded-xl hover:border-primary hover:bg-gray-800 transition-all duration-300 transform hover:scale-105"
          >
            Sign In
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`
                p-6 rounded-2xl border transition-all duration-500 transform hover:scale-105 cursor-pointer
                ${index === activeFeature 
                  ? 'bg-gradient-to-br from-primary/20 to-secondary/20 border-primary shadow-xl shadow-primary/30' 
                  : 'bg-background-surface border-gray-800 hover:border-gray-700'
                }
              `}
              onClick={() => setActiveFeature(index)}
            >
              <div className="text-5xl mb-4 animate-bounce-slow">{feature.icon}</div>
              <h3 className="text-xl font-bold text-text-primary mb-2">{feature.title}</h3>
              <p className="text-text-secondary">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-gray-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <StatCard number="10K+" label="Users" />
          <StatCard number="500K+" label="Outfits Generated" />
          <StatCard number="95%" label="Accuracy" />
          <StatCard number="24/7" label="Available" />
        </div>
      </div>

      {/* Footer */}
      <footer className="relative text-center py-8 text-text-secondary border-t border-gray-800">
        <p>© 2025 Fashion AI. Powered by cutting-edge machine learning.</p>
      </footer>
    </div>
  )
}

function StatCard({ number, label }) {
  return (
    <div className="animate-fadeInUp">
      <div className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
        {number}
      </div>
      <div className="text-text-secondary">{label}</div>
    </div>
  )
}

export default LandingPage
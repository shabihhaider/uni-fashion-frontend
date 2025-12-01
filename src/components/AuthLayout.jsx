import React from 'react';

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-editorial-gradient-alt relative overflow-hidden">
      
      {/* Ambient background elements - subtle, editorial */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top right accent wash */}
        <div 
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-30 animate-float"
          style={{
            background: 'radial-gradient(circle, rgba(229, 200, 178, 0.15) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        
        {/* Bottom left accent wash */}
        <div 
          className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-25 animate-float"
          style={{
            background: 'radial-gradient(circle, rgba(229, 200, 178, 0.12) 0%, transparent 70%)',
            filter: 'blur(50px)',
            animationDelay: '2s',
          }}
        />

        {/* Subtle noise texture overlay */}
        <div 
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Main content container */}
      <div className="w-full max-w-md relative z-10">
        
        {/* Brand mark - minimal and refined */}
        <div 
          className="mb-16 text-center opacity-0 animate-fade-in"
          style={{ animationDelay: '100ms' }}
        >
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative">
              {/* Minimalist logo icon */}
              <div className="w-12 h-12 border border-accent/40 rounded-sm flex items-center justify-center backdrop-blur-sm">
                <svg 
                  className="w-6 h-6 text-accent" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  strokeWidth="1"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
                  />
                </svg>
              </div>

              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-16 h-16">
                <img src="/src/assets/logo.png" alt="Logo" />
              </div>
            </div>
          </div>

          {/* Wordmark */}
          <h1 className="font-serif text-2xl tracking-tight text-text-primary mb-2">
            Stylence
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase text-text-muted font-light">
            Curated Wardrobe
          </p>
        </div>

        {/* Title section */}
        <div 
          className="mb-12 text-center opacity-0 animate-fade-in-up"
          style={{ animationDelay: '200ms' }}
        >
          <h2 className="font-serif text-4xl mb-3 text-text-primary">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-text-secondary font-light leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Form container - glass morphism card */}
        <div 
          className="surface-glass rounded-none p-12 opacity-0 animate-scale-in"
          style={{ animationDelay: '300ms' }}
        >
          {children}
        </div>

        {/* Footer note */}
        <p 
          className="mt-8 text-center text-xs text-text-muted font-light tracking-wide opacity-0 animate-fade-in"
          style={{ animationDelay: '400ms' }}
        >
          AI-powered styling recommendations
        </p>
      </div>
    </div>
  );
}

export default AuthLayout;
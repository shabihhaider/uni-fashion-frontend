import React, { useState, useCallback, useMemo } from 'react';
import { Sparkles, MapPin, Calendar, Loader, TrendingUp, AlertCircle, Check, RefreshCw, Info } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';

function RecommendPage() {
  const { user } = useAuth();
  const { success, error: showError, info } = useToast();
  
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const [formState, setFormState] = useState({
    occasion: '',
    location: ''
  });

  const [uiState, setUiState] = useState({
    loading: false,
    hasAttempted: false,
    recommendations: null,
    error: null
  });

  // ============================================================================
  // PREDEFINED OPTIONS
  // ============================================================================
  const OCCASIONS = useMemo(() => [
    { id: 'casual', label: 'Casual Day', icon: '👕', description: 'Relaxed, everyday wear' },
    { id: 'work', label: 'Work/Office', icon: '💼', description: 'Professional attire' },
    { id: 'formal', label: 'Formal Event', icon: '🎩', description: 'Black-tie, elegant' },
    { id: 'party', label: 'Party/Night Out', icon: '🎉', description: 'Fun, stylish' },
    { id: 'sport', label: 'Sports/Gym', icon: '⚽', description: 'Active, comfortable' },
    { id: 'date', label: 'Date Night', icon: '💕', description: 'Romantic, impressive' },
  ], []);

  const LOCATIONS = useMemo(() => [
    { id: 'indoor', label: 'Indoor', icon: '🏠', description: 'Climate controlled' },
    { id: 'outdoor', label: 'Outdoor', icon: '🌳', description: 'Weather dependent' },
    { id: 'beach', label: 'Beach', icon: '🏖️', description: 'Hot, sunny, casual' },
    { id: 'city', label: 'City', icon: '🏙️', description: 'Urban environment' },
    { id: 'mountain', label: 'Mountain', icon: '⛰️', description: 'Cool, layered' },
  ], []);

  // ============================================================================
  // SUBMIT HANDLER
  // ============================================================================
  const handleSubmit = useCallback(async (e, forceRefresh = false) => {
    e.preventDefault();

    if (!formState.occasion || !formState.location) {
      showError('Please select both occasion and location');
      return;
    }

    // Clear old recommendations
    setUiState(prev => ({ 
      ...prev, 
      loading: true, 
      error: null,
      recommendations: null // Force clear
    }));

    try {
      const userId = user?.id;
      if (!userId) {
        throw new Error('User session invalid. Please log in again.');
      }

      const payload = {
        user_id: userId,
        occasion: formState.occasion.trim(),
        location: formState.location.trim(),
        timestamp: Date.now(), // Force fresh generation
        refresh: forceRefresh // Add refresh flag
      };

      const response = await api.getRecommendations(payload);
      const rawOutfits = response.data?.outfits || [];
      
      if (rawOutfits.length === 0) {
        const errorMessage = 'No suitable outfit combinations found. Try uploading more items or selecting different occasion/location.';
        setUiState(prev => ({
          ...prev,
          loading: false,
          hasAttempted: true,
          recommendations: null,
          error: errorMessage
        }));
        info('Try uploading more items for better recommendations', 5000);
        return;
      }

      // Use backend data directly
      const formattedRecommendations = rawOutfits.map(outfit => ({
        id: outfit.id,
        final_score: outfit.final_score || 50,
        ai_compatibility_score: outfit.ai_compatibility_score || 0.5,
        items: outfit.items || [],
        outfit_items: outfit.items || []
      }));

      setUiState(prev => ({
        ...prev,
        loading: false,
        hasAttempted: true,
        recommendations: {
          occasion: formState.occasion,
          location: formState.location,
          recommendations: formattedRecommendations,
          generatedAt: new Date().toISOString()
        },
        error: null
      }));

      success(`✨ Generated ${formattedRecommendations.length} fresh outfit ideas!`);

    } catch (err) {
      console.error("Recommendation Error:", err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to generate recommendations. Please try again.';
      setUiState(prev => ({
        ...prev,
        loading: false,
        hasAttempted: true,
        error: errorMessage
      }));
      showError(errorMessage);
    }
  }, [formState, user, showError, success, info]);

  // Refresh handler
  const handleRefresh = useCallback((e) => {
    handleSubmit(e, true);
  }, [handleSubmit]);

  // ============================================================================
  // HANDLERS
  // ============================================================================
  const handleQuickSelect = useCallback((type, value) => {
    setFormState(prev => ({ ...prev, [type]: value }));
  }, []);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================
  const isFormValid = formState.occasion && formState.location;
  const hasRecommendations = uiState.recommendations?.recommendations?.length > 0;

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      {/* ===== HEADER ===== */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
          <Sparkles className="w-8 h-8 text-accent" />
        </div>
        <h1 className="font-serif text-4xl text-text-primary mb-3">AI Outfit Recommendations</h1>
        <p className="text-text-secondary font-light max-w-2xl mx-auto">
          Get personalized outfit suggestions powered by AI. Select your occasion and location for smart recommendations.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ===== MAIN FORM SECTION ===== */}
        <div className="lg:col-span-2">
          <div className="bg-surface/50 border border-border-color rounded-lg p-8">
            <div className="space-y-8">
              {/* OCCASION SELECTOR */}
              <div>
                <label className="flex items-center gap-2 text-sm tracking-[0.1em] uppercase mb-4 font-light text-text-primary">
                  <Calendar className="w-4 h-4 text-accent" />
                  What's the Occasion?
                </label>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => handleQuickSelect('occasion', occ.label)}
                      className={`
                        p-4 border rounded-lg text-left transition-all hover:scale-[1.02] duration-200
                        focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                        ${formState.occasion === occ.label
                          ? 'border-accent bg-accent/10 shadow-md ring-2 ring-accent ring-offset-2 ring-offset-background'
                          : 'border-border-color hover:border-accent/50'
                        }
                      `}
                      title={occ.description}
                    >
                      <div className="text-2xl mb-2">{occ.icon}</div>
                      <div className="text-sm font-medium text-text-primary">{occ.label}</div>
                      <div className="text-xs text-text-muted mt-1">{occ.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* LOCATION SELECTOR */}
              <div>
                <label className="flex items-center gap-2 text-sm tracking-[0.1em] uppercase mb-4 font-light text-text-primary">
                  <MapPin className="w-4 h-4 text-accent" />
                  Where Will You Be?
                </label>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {LOCATIONS.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleQuickSelect('location', loc.label)}
                      className={`
                        p-4 border rounded-lg text-left transition-all hover:scale-[1.02] duration-200
                        focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                        ${formState.location === loc.label
                          ? 'border-accent bg-accent/10 shadow-md ring-2 ring-accent ring-offset-2 ring-offset-background'
                          : 'border-border-color hover:border-accent/50'
                        }
                      `}
                      title={loc.description}
                    >
                      <div className="text-2xl mb-2">{loc.icon}</div>
                      <div className="text-sm font-medium text-text-primary">{loc.label}</div>
                      <div className="text-xs text-text-muted mt-1">{loc.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                onClick={handleSubmit}
                disabled={uiState.loading || !isFormValid}
                className="w-full group relative py-4 text-sm tracking-[0.15em] uppercase font-light text-background bg-accent hover:bg-accent-dark transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 rounded-lg"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                
                <span className="relative flex items-center justify-center gap-2">
                  {uiState.loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Analyzing {formState.occasion || 'wardrobe'}...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Generate Outfits</span>
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ===== SIDEBAR ===== */}
        <div className="space-y-6">
          {/* HOW IT WORKS */}
          <div className="bg-surface/50 border border-border-color rounded-lg p-6">
            <h3 className="font-serif text-xl text-text-primary mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              How It Works
            </h3>
            <ul className="space-y-3 text-sm text-text-secondary">
              {[
                'Smart filtering by occasion',
                'AI evaluates style & color harmony',
                'Context-aware scoring',
                'Fresh combinations every time',
                'Top 5 best matches for you'
              ].map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* TIPS */}
          <div className="bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 rounded-lg p-6">
            <h3 className="font-serif text-lg text-text-primary mb-3 flex items-center gap-2">
              <Info className="w-5 h-5 text-accent" />
              Pro Tips
            </h3>
            <ul className="text-sm text-text-secondary font-light space-y-1">
              <li>• Upload 10+ items for variety</li>
              <li>• Mix different styles & colors</li>
              <li>• Include multiple shoe options</li>
              <li>• Click refresh for new ideas</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ===== RECOMMENDATIONS DISPLAY ===== */}
      {uiState.hasAttempted && (
        <div className="mt-12 animate-fade-in">
          {uiState.error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-200 mb-1">
                    Unable to Generate Recommendations
                  </h3>
                  <p className="text-red-800 dark:text-red-300 text-sm">{uiState.error}</p>
                </div>
              </div>
            </div>
          )}

          {hasRecommendations && (
            <>
              {/* Header with Refresh */}
              <div className="flex items-center justify-between mb-6">
                <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-transparent border-l-4 border-accent rounded-lg p-6 flex-1">
                  <h2 className="font-serif text-2xl text-text-primary mb-2">Recommended Outfits</h2>
                  <p className="text-text-secondary font-light">
                    For <span className="text-accent font-medium capitalize">{uiState.recommendations.occasion}</span> {' '}
                    in <span className="text-accent font-medium capitalize">{uiState.recommendations.location}</span>
                  </p>
                </div>

                <button
                  onClick={handleRefresh}
                  disabled={uiState.loading}
                  className="ml-4 flex items-center gap-2 px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-all disabled:opacity-50"
                  title="Generate new combinations"
                >
                  <RefreshCw className={`w-4 h-4 ${uiState.loading ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium">Refresh</span>
                </button>
              </div>

              {/* Outfits Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {uiState.recommendations.recommendations.map((outfit, index) => (
                  <OutfitCard key={outfit.id || `outfit-${index}`} outfit={outfit} index={index} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// OUTFIT CARD COMPONENT
// ============================================================================
function OutfitCard({ outfit, index }) {
  const items = outfit.items || outfit.outfit_items || [];
  const finalScore = outfit.final_score || 50;
  const aiCompatibilityRaw = outfit.ai_compatibility_score || 0.5;
  const aiScore = Math.round(aiCompatibilityRaw * 100);
  
  const validatedFinalScore = Math.min(Math.max(finalScore, 0), 100);
  const validatedAiScore = Math.min(Math.max(aiScore, 0), 100);

  return (
    <div 
      className="bg-surface/50 border border-border-color rounded-lg overflow-hidden hover:border-accent/50 hover:shadow-lg transition-all animate-scale-in group"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* HEADER */}
      <div className="bg-gradient-to-r from-accent/10 to-transparent px-4 py-3 border-b border-border-color">
        <h3 className="font-medium text-text-primary flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-accent text-background flex items-center justify-center text-xs font-semibold">
            {index + 1}
          </span>
          Outfit Suggestion
        </h3>
      </div>

      {/* ITEMS */}
      <div className="p-4">
        {items && items.length > 0 ? (
          <div className="space-y-3 mb-4">
            {items.map((item, i) => (
              <OutfitItemDisplay key={item.id || `item-${i}`} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center text-text-muted text-sm py-8">
            <p>No items in this outfit</p>
          </div>
        )}

        {/* SCORES */}
        <div className="space-y-3 pt-4 border-t border-border-color">
          <ScoreBar 
            label="AI Compatibility" 
            score={validatedAiScore}
            accent="from-blue-500 to-blue-600"
          />
          <ScoreBar 
            label="Overall Match" 
            score={validatedFinalScore}
            accent="from-accent to-accent-dark"
            primary
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// OUTFIT ITEM DISPLAY
// ============================================================================
function OutfitItemDisplay({ item }) {
  const imagePath = item.image_path || '';
  const imageUrl = imagePath.startsWith('http') 
    ? imagePath 
    : `http://127.0.0.1:5001/${imagePath.startsWith('/') ? imagePath.slice(1) : imagePath}`;

  const category = item.category || 'Item';
  const style = item.style || 'casual';

  const handleImageError = (e) => {
    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect fill="%23e5e7eb"/><text x="32" y="32" text-anchor="middle" dy=".3em" fill="%239ca3af" font-size="10">No Image</text></svg>';
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-background-alt rounded border border-border-color hover:border-accent/30 transition-colors">
      <img
        src={imageUrl}
        alt={`${category} - ${style}`}
        onError={handleImageError}
        className="w-16 h-16 object-cover rounded flex-shrink-0"
        loading="lazy"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary capitalize truncate">
          {category.replace(/_/g, ' ')}
        </p>
        <p className="text-xs text-text-muted capitalize truncate">
          {style}
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// SCORE BAR COMPONENT
// ============================================================================
function ScoreBar({ label, score, accent, primary = false }) {
  const validatedScore = Math.min(Math.max(parseFloat(score) || 0, 0), 100);
  const displayScore = Math.round(validatedScore);
  
  let scoreColor = 'text-text-primary';
  if (displayScore >= 80) {
    scoreColor = 'text-green-500';
  } else if (displayScore >= 60) {
    scoreColor = 'text-yellow-500';
  } else if (displayScore >= 40) {
    scoreColor = 'text-orange-500';
  } else {
    scoreColor = 'text-red-500';
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs tracking-wider ${primary ? 'font-semibold' : 'font-normal'} text-text-muted uppercase`}>
          {label}
        </span>
        <span className={`text-sm font-semibold ${scoreColor}`}>
          {displayScore}%
        </span>
      </div>
      
      <div className="h-2 bg-neutral-light/20 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${accent} transition-all duration-500 ease-out`}
          style={{ width: `${validatedScore}%` }}
          role="progressbar"
          aria-valuenow={displayScore}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}

export default RecommendPage;
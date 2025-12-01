import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Trash2, X, Download, Grid, List, Eye } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';

function WardrobePage() {
  const { user } = useAuth();
  const { success, error: showError, info } = useToast();
  
  // State management
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [imageModal, setImageModal] = useState(null);

  // Fetch wardrobe items
  useEffect(() => {
    fetchWardrobe();
  }, []);

  const fetchWardrobe = async () => {
  try {
    setLoading(true);
    setError(null);
    const response = await api.getWardrobe();
    const items = response.data.items || [];
    
    // DEBUG: Check item structure
    console.log('📦 Total items fetched:', items.length);
    if (items.length > 0) {
      console.log('📦 First item:', items[0]);
      console.log('📦 Item keys:', Object.keys(items[0]));
      console.log('📦 First item ID field:', items[0].id);
    }
    
    setItems(items);
  } catch (err) {
    console.error('Failed to fetch wardrobe:', err);
    setError(err.message || 'Failed to load wardrobe');
    showError('Failed to load your wardrobe. Please try again.');
  } finally {
    setLoading(false);
  }
};

  // Get unique categories from items
  const categories = useMemo(() => {
    const cats = new Set(items.map(item => item.category).filter(Boolean));
    return ['all', ...Array.from(cats)];
    }, [items]);

  // Filter and search logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        return (
            item.category?.toLowerCase().includes(search) ||
            item.style?.toLowerCase().includes(search) ||
            item.pattern?.toLowerCase().includes(search) ||
            item.fabric?.toLowerCase().includes(search) ||
            item.sleeve?.toLowerCase().includes(search)
        );
      }

      return true;
    });
  }, [items, searchTerm, selectedCategory]);

  // Handle item selection
  const toggleItemSelection = (itemId) => {
    const newSelection = new Set(selectedItems);
    if (newSelection.has(itemId)) {
      newSelection.delete(itemId);
    } else {
      newSelection.add(itemId);
    }
    setSelectedItems(newSelection);
  };

  // Handle single item delete
  const handleDelete = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      await api.deleteWardrobeItem(itemId);
      setItems(prev => prev.filter(item => item.id !== itemId));
      success('Item deleted successfully');
    } catch (err) {
      console.error('Delete failed:', err);
      showError(err.message || 'Failed to delete item');
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) {
      info('Please select items to delete');
      return;
    }

    if (!window.confirm(`Delete ${selectedItems.size} selected item(s)?`)) {
      return;
    }

    try {
      await Promise.all(
        Array.from(selectedItems).map(id => api.deleteWardrobeItem(id))
      );
      setItems(prev => prev.filter(item => !selectedItems.has(item.id)));
      setSelectedItems(new Set());
      success(`${selectedItems.size} item(s) deleted successfully`);
    } catch (err) {
      console.error('Bulk delete failed:', err);
      showError('Failed to delete some items');
    }
  };

  // Export wardrobe as JSON
  const handleExport = () => {
    const dataStr = JSON.stringify(items, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wardrobe-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    success('Wardrobe exported successfully');
  };

  // Loading state
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="font-serif text-4xl text-text-primary mb-8">Your Wardrobe</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error && items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-8">
          <h2 className="font-serif text-2xl text-red-600 dark:text-red-400 mb-4">
            Oops! Something went wrong
          </h2>
          <p className="text-text-secondary mb-6">{error}</p>
          <button
            onClick={fetchWardrobe}
            className="px-6 py-2 bg-accent hover:bg-accent-dark text-background transition-all text-sm tracking-widest uppercase"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-4xl text-text-primary mb-2">Your Wardrobe</h1>
          <p className="text-text-secondary font-light">
            {filteredItems.length} of {items.length} items
            {selectedItems.size > 0 && ` • ${selectedItems.size} selected`}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {/* Export Button */}
          <button
            onClick={handleExport}
            disabled={items.length === 0}
            className="flex items-center gap-2 px-4 py-2 border border-border-color hover:border-accent transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            title="Export wardrobe as JSON"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>

          {/* Bulk Delete Button */}
          {selectedItems.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white transition-colors text-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete ({selectedItems.size})</span>
            </button>
          )}

          {/* View Mode Toggle */}
          <div className="flex border border-border-color rounded overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-accent text-background' 
                  : 'hover:bg-accent/10'
              }`}
              title="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors border-l border-border-color ${
                viewMode === 'list' 
                  ? 'bg-accent text-background' 
                  : 'hover:bg-accent/10'
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-surface/50 border border-border-color rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search by category, style, pattern..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-transparent border border-border-color rounded focus:border-accent focus:outline-none transition-colors text-text-primary placeholder-text-muted/50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 bg-transparent border border-border-color rounded focus:border-accent focus:outline-none transition-colors text-text-primary capitalize cursor-pointer"
          >
            {categories.map(cat => (
              <option key={cat} value={cat} className="bg-background">
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {(searchTerm || selectedCategory !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 text-sm text-text-secondary hover:text-accent transition-colors whitespace-nowrap"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
            <Search className="w-8 h-8 text-accent" />
          </div>
          <h3 className="font-serif text-2xl text-text-primary mb-2">
            {items.length === 0 ? 'Your wardrobe is empty' : 'No items found'}
          </h3>
          <p className="text-text-secondary font-light mb-6">
            {items.length === 0 
              ? 'Start by uploading your first clothing item'
              : 'Try adjusting your search or filters'
            }
          </p>
          {items.length === 0 && (
            <a
              href="/upload"
              className="inline-block px-6 py-3 bg-accent hover:bg-accent-dark text-background transition-all text-sm tracking-widest uppercase"
            >
              Upload Items
            </a>
          )}
        </div>
      )}

      {/* Items Grid/List */}
      {filteredItems.length > 0 && (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'flex flex-col gap-4'
        }>
          {filteredItems.map(item => {
            // DEBUG: Log item structure
            if (!item.id) {
                console.error('❌ Item missing ID:', item);
            }
            
            return (
                <WardrobeItemCard
                key={item.id || Math.random()}
                item={item}
                viewMode={viewMode}
                isSelected={selectedItems.has(item.id)}
                onToggleSelect={() => toggleItemSelection(item.id)}
                onDelete={() => handleDelete(item.id)}
                onView={() => setImageModal(item)}
                />
            );
            })}
        </div>
      )}

      {/* Image Modal */}
      {imageModal && (
        <ImageModal item={imageModal} onClose={() => setImageModal(null)} />
      )}
    </div>
  );
}

// Wardrobe Item Card Component
function WardrobeItemCard({ item, viewMode, isSelected, onToggleSelect, onDelete, onView }) {
  const imageUrl = `http://127.0.0.1:5001/${item.image_path}`;

  if (viewMode === 'list') {
    return (
      <div className="bg-surface/50 border border-border-color rounded-lg p-4 flex gap-4 hover:border-accent/50 transition-all">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="w-5 h-5 rounded border-border-color text-accent focus:ring-accent focus:ring-offset-0 cursor-pointer"
        />
        
        <img
            src={imageUrl}
            alt="Wardrobe item"
            className="w-20 h-20 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
            onClick={onView}
            loading="lazy"
            onError={(e) => {
            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd"/></svg>';
          }}
        />

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-text-primary capitalize mb-1">
            {item.category?.replace(/_/g, ' ') || 'Unknown'}
          </h3>
          <div className="flex flex-wrap gap-2 text-xs text-text-secondary">
            {item.style && (
            <span className="px-2 py-1 bg-accent/10 rounded">{item.style}</span>
            )}
            {item.pattern && (
            <span className="px-2 py-1 bg-accent/10 rounded">{item.pattern}</span>
            )}
            {item.fabric && (
            <span className="px-2 py-1 bg-accent/10 rounded">{item.fabric}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onView}
            className="p-2 text-text-secondary hover:text-accent transition-colors"
            title="View full size"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-text-secondary hover:text-red-500 transition-colors"
            title="Delete item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="group relative bg-surface/50 border border-border-color rounded-lg overflow-hidden hover:border-accent/50 hover:shadow-lg transition-all">
      {/* Selection Checkbox */}
      <div className="absolute top-3 left-3 z-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="w-5 h-5 rounded border-border-color text-accent focus:ring-accent focus:ring-offset-0 cursor-pointer shadow-lg"
        />
      </div>

      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-neutral-light/20 cursor-pointer" onClick={onView}>
        <img
            src={imageUrl}
            alt="Wardrobe item"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999">No Image</text></svg>';
          }}
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView();
            }}
            className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
            title="View full size"
          >
            <Eye className="w-5 h-5 text-gray-800" />
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="p-4">
        <h3 className="font-medium text-text-primary mb-2 capitalize">
          {item.category?.replace(/_/g, ' ') || 'Unknown Item'}
        </h3>
        
        <div className="flex flex-wrap gap-1.5 mb-3">
          {item.style && (
            <span className="text-xs px-2 py-1 bg-accent/10 text-text-secondary rounded">
                {item.style}
            </span>
            )}
            {item.pattern && (
            <span className="text-xs px-2 py-1 bg-accent/10 text-text-secondary rounded">
                {item.pattern}
            </span>
        )}
        </div>

        <button
          onClick={onDelete}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-800 rounded transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
}

// Skeleton Loading Card
function SkeletonCard() {
  return (
    <div className="bg-surface/50 border border-border-color rounded-lg overflow-hidden animate-pulse">
      <div className="aspect-square bg-neutral-light/20" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-neutral-light/20 rounded w-3/4" />
        <div className="flex gap-2">
          <div className="h-6 bg-neutral-light/20 rounded w-16" />
          <div className="h-6 bg-neutral-light/20 rounded w-20" />
        </div>
        <div className="h-8 bg-neutral-light/20 rounded" />
      </div>
    </div>
  );
}

// Image Modal Component
function ImageModal({ item, onClose }) {
  const imageUrl = `http://127.0.0.1:5001/${item.image_path}`;

  // Prepare attributes from flat structure
  const attributes = {
    category: item.category,
    style: item.style,
    pattern: item.pattern,
    fabric: item.fabric,
    sleeve: item.sleeve,
    article_type: item.article_type,
    sub_category: item.sub_category,
    master_category: item.master_category,
    gender_tag: item.gender_tag
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in"
      onClick={onClose}
    >
      <div className="relative max-w-4xl w-full max-h-[90vh] bg-surface rounded-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col md:flex-row">
          <div className="flex-1 bg-black flex items-center justify-center p-8">
            <img
              src={imageUrl}
              alt="Full size"
              className="max-w-full max-h-[70vh] object-contain"
            />
          </div>

          <div className="md:w-80 p-6 bg-surface">
            <h2 className="font-serif text-2xl text-text-primary mb-4 capitalize">
              {item.category?.replace(/_/g, ' ') || 'Item Details'}
            </h2>
            
            <div className="space-y-3">
              {Object.entries(attributes).map(([key, value]) => (
                value && value !== 'unknown' && (
                  <div key={key} className="flex justify-between items-center py-2 border-b border-border-color">
                    <span className="text-sm text-text-muted capitalize">{key.replace(/_/g, ' ')}</span>
                    <span className="text-sm text-text-primary font-medium capitalize">{value.replace(/_/g, ' ')}</span>
                  </div>
                )
              ))}
            </div>

            <div className="mt-6 text-xs text-text-muted">
              Item ID: {item.id}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default WardrobePage;
import { useState, useMemo } from 'react';
import { Search, X, Plus } from 'lucide-react';
import { indicatorRegistry } from '../indicators/core/registry';
import { IndicatorCategory, IndicatorDefinition } from '../indicators/core/types';
import { useDialogEscape } from './useDialogEscape';

interface IndicatorBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onAddIndicator: (definitionId: string) => void;
}

export default function IndicatorBrowser({
  isOpen,
  onClose,
  onAddIndicator,
}: IndicatorBrowserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IndicatorCategory | 'All'>('All');

  const categories = useMemo(() => {
    return ['All', ...Object.values(IndicatorCategory)];
  }, []);

  const filteredIndicators = useMemo(() => {
    let indicators = indicatorRegistry.getAll();

    if (selectedCategory !== 'All') {
      indicators = indicators.filter(
        (ind) => ind.metadata.category === selectedCategory
      );
    }

    if (searchQuery.trim()) {
      indicators = indicatorRegistry.search(searchQuery);
      if (selectedCategory !== 'All') {
        indicators = indicators.filter(
          (ind) => ind.metadata.category === selectedCategory
        );
      }
    }

    return indicators;
  }, [searchQuery, selectedCategory]);

  useDialogEscape(isOpen, onClose);

  if (!isOpen) return null;

  const handleAddIndicator = (definitionId: string) => {
    onAddIndicator(definitionId);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[var(--ck-overlay,rgba(0,0,0,0.5))] flex items-center justify-center z-50 p-4 sm:p-6">
      <div
        className="bg-[var(--ck-surface,#1e293b)] rounded-[var(--ck-radius,0.5rem)] shadow-xl w-full max-w-3xl max-h-[calc(100dvh-2rem)] sm:max-h-[80vh] flex flex-col overflow-hidden"
        style={{ fontFamily: 'var(--ck-font, inherit)' }}
      >
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-[var(--ck-border,#334155)]">
          <h2 className="text-base sm:text-lg font-semibold text-[var(--ck-text,#f1f5f9)]">Add Indicator</h2>
          <button
            onClick={onClose}
            className="text-[var(--ck-text-muted,#94a3b8)] hover:text-[var(--ck-text,#f1f5f9)] transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-3 sm:p-4 border-b border-[var(--ck-border,#334155)]">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ck-text-muted,#94a3b8)]"
              size={20}
            />
            <input
              type="text"
              placeholder="Search indicators..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[var(--ck-surface-2,#334155)] border border-[var(--ck-border,#334155)] rounded-[var(--ck-radius,0.5rem)] text-[var(--ck-text,#f1f5f9)] placeholder-[var(--ck-text-muted,#94a3b8)] focus:outline-none focus:ring-2 focus:ring-[var(--ck-ring,#3b82f6)]"
            />
          </div>

          <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category as IndicatorCategory | 'All')}
                className={`px-3 py-1.5 rounded-[var(--ck-radius,0.5rem)] text-sm font-medium whitespace-nowrap transition ${
                  selectedCategory === category
                    ? 'bg-[var(--ck-accent,#2563eb)] text-[var(--ck-accent-text,#ffffff)]'
                    : 'bg-[var(--ck-surface-2,#334155)] text-[var(--ck-text-secondary,#cbd5e1)] hover:bg-[var(--ck-surface-hover,#475569)]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4">
          {filteredIndicators.length === 0 ? (
            <div className="text-center py-12 text-[var(--ck-text-muted,#94a3b8)]">
              <p>No indicators found</p>
              {searchQuery && (
                <p className="text-sm mt-2">
                  Try adjusting your search or category filter
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredIndicators.map((indicator) => (
                <IndicatorCard
                  key={indicator.metadata.id}
                  indicator={indicator}
                  onAdd={() => handleAddIndicator(indicator.metadata.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface IndicatorCardProps {
  indicator: IndicatorDefinition;
  onAdd: () => void;
}

function IndicatorCard({ indicator, onAdd }: IndicatorCardProps) {
  const getCategoryColor = (category: IndicatorCategory) => {
    switch (category) {
      case IndicatorCategory.TREND:
        return 'bg-blue-500/20 text-blue-400';
      case IndicatorCategory.MOMENTUM:
        return 'bg-purple-500/20 text-purple-400';
      case IndicatorCategory.VOLATILITY:
        return 'bg-orange-500/20 text-orange-400';
      case IndicatorCategory.VOLUME:
        return 'bg-green-500/20 text-green-400';
      case IndicatorCategory.OSCILLATORS:
        return 'bg-pink-500/20 text-pink-400';
      default:
        return 'bg-slate-500/20 text-slate-400';
    }
  };

  return (
    <div className="bg-[var(--ck-surface-2,#334155)] rounded-[var(--ck-radius,0.5rem)] p-3 sm:p-4 hover:bg-[var(--ck-surface-hover,#475569)] transition group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h3 className="text-[var(--ck-text,#f1f5f9)] font-medium">{indicator.metadata.name}</h3>
            <span
              className={`px-2 py-0.5 rounded text-xs font-medium ${getCategoryColor(
                indicator.metadata.category
              )}`}
            >
              {indicator.metadata.category}
            </span>
          </div>
          <p className="text-sm text-[var(--ck-text-muted,#94a3b8)]">{indicator.metadata.description}</p>
        </div>
        <button
          onClick={onAdd}
          // Revealed on hover where there is one; always shown on touch screens.
          className="flex shrink-0 items-center gap-1.5 px-3 py-1.5 bg-[var(--ck-accent,#2563eb)] hover:bg-[var(--ck-accent-hover,#1d4ed8)] text-[var(--ck-accent-text,#ffffff)] rounded-[var(--ck-radius,0.5rem)] transition text-sm font-medium opacity-0 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <Plus size={16} />
          Add
        </button>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Search, FileJson, Sparkles } from 'lucide-react';
import type { ResearchClientInput } from './researchClient.ts';

interface Props {
  isLoading: boolean;
  onSubmit: (input: ResearchClientInput) => void;
}

export const ResearchQueryForm: React.FC<Props> = ({ isLoading, onSubmit }) => {
  const [dishName, setDishName] = useState('trứng chiên');
  const [servings, setServings] = useState<number>(2);
  const [provider, setProvider] = useState<'mock' | 'manual'>('mock');
  const [manualPackJson, setManualPackJson] = useState('');
  const [includeNutrition, setIncludeNutrition] = useState(false);
  const [includeSafety, setIncludeSafety] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;
    onSubmit({
      dishName: dishName.trim(),
      servings,
      provider,
      manualPackJson,
      includeNutrition,
      includeSafety,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="dishName" className="block text-sm font-semibold text-foreground mb-1">
            Tên món ăn muốn nghiên cứu
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              id="dishName"
              type="text"
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              placeholder="Ví dụ: trứng chiên, canh chua cá lóc, bò kho..."
              className="w-full pl-10 pr-4 py-2.5 bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="w-full md:w-36">
          <label htmlFor="servings" className="block text-sm font-semibold text-foreground mb-1">
            Khẩu phần (suất)
          </label>
          <input
            id="servings"
            type="number"
            min={1}
            max={12}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value))}
            className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            disabled={isLoading}
          />
        </div>

        <div className="w-full md:w-44">
          <label htmlFor="provider" className="block text-sm font-semibold text-foreground mb-1">
            Chế độ Engine
          </label>
          <select
            id="provider"
            value={provider}
            onChange={(e) => setProvider(e.target.value as 'mock' | 'manual')}
            className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            disabled={isLoading}
          >
            <option value="mock">MOCK (Offline Fixture)</option>
            <option value="manual">MANUAL (Gói nguồn)</option>
          </select>
        </div>
      </div>

      {provider === 'manual' && (
        <div className="bg-muted/50 border border-border rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <FileJson size={16} className="text-primary" />
            <span>Nội dung JSON gói nguồn (ManualSourcePack):</span>
          </div>
          <textarea
            value={manualPackJson}
            onChange={(e) => setManualPackJson(e.target.value)}
            rows={5}
            placeholder={`{\n  "schemaVersion": 1,\n  "query": "trứng chiên",\n  "generatedAt": "2026-09-27T00:00:00Z",\n  "sources": [\n    {\n      "url": "https://example.com/recipe",\n      "title": "Cách làm trứng chiên",\n      "excerpt": "Đập 2 quả trứng gà cùng 5ml nước mắm..."\n    }\n  ]\n}`}
            className="w-full p-2.5 font-mono text-xs bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={isLoading}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeSafety}
              onChange={(e) => setIncludeSafety(e.target.checked)}
              disabled={isLoading}
            />
            <span>Thu thập an toàn thực phẩm</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeNutrition}
              onChange={(e) => setIncludeNutrition(e.target.checked)}
              disabled={isLoading}
            />
            <span>Thu thập dinh dưỡng / calo</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading || !dishName.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg shadow hover:opacity-90 transition-opacity disabled:opacity-50 text-sm cursor-pointer"
        >
          <Sparkles size={16} />
          <span>{isLoading ? 'Đang phân tích...' : 'Bắt đầu nghiên cứu'}</span>
        </button>
      </div>
    </form>
  );
};

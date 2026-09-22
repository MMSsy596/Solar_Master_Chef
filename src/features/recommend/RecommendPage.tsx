import React, { useState } from 'react';
import type { ContractBundle, InventoryLot, Recipe, Ingredient } from '../../domain/types';
import { recommendRecipes, type Recommendation, type MealType, type CalorieLevel } from '../../domain/recommend';

export interface RecommendPageProps {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  inventorySnapshot: InventoryLot[];
  asOfDate: string;
  onSelectRecipeForMenu?: (recipeId: string) => void;
}

export const RecommendPage: React.FC<RecommendPageProps> = ({
  catalog,
  inventorySnapshot,
  asOfDate,
  onSelectRecipeForMenu,
}) => {
  const [mealType, setMealType] = useState<MealType | 'all'>('all');
  const [calorieLevel, setCalorieLevel] = useState<CalorieLevel | 'all'>('all');
  const [servings, setServings] = useState<number>(4);
  const [onlyOnHand, setOnlyOnHand] = useState<boolean>(false);
  const [includeDrinks, setIncludeDrinks] = useState<boolean>(true);
  const [useSynthetic, setUseSynthetic] = useState<boolean>(true);
  const [suggestions, setSuggestions] = useState<Recommendation[]>([]);
  const [blocked, setBlocked] = useState<Array<{ recipeId: string; reasons: string[] }>>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const recipeMap = React.useMemo(
    () => new Map(catalog.recipes.map(r => [r.id, r])),
    [catalog.recipes]
  );
  const ingredientMap = React.useMemo(
    () => new Map(catalog.ingredients.map(i => [i.id, i])),
    [catalog.ingredients]
  );

  const handleRecommend = () => {
    setHasSearched(true);
    const res = recommendRecipes({
      catalog,
      inventorySnapshot,
      asOfDate: asOfDate || '2026-09-21',
      servings,
      mealType: mealType === 'all' ? undefined : mealType,
      calorieLevel: calorieLevel === 'all' ? undefined : calorieLevel,
      onlyOnHand,
      includeDrinkSuggestions: includeDrinks,
      exposure: useSynthetic ? { kind: 'synthetic' } : { kind: 'public' },
    });

    if (res.ok) {
      setSuggestions(res.value.suggestions);
      setBlocked(res.value.blocked);
    } else {
      setSuggestions([]);
      setBlocked([]);
    }
  };

  return (
    <div className="recommend-page" style={{ maxWidth: '100%', padding: '1rem' }}>
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.75rem', color: '#1a202c' }}>
          💡 Gợi ý món ăn thông minh
        </h1>
        <p style={{ margin: 0, color: '#4a5568', fontSize: '0.9rem' }}>
          Đề xuất món dựa trên nguyên liệu sẵn có trong kho, khẩu phần, nhu cầu calo và tự động loại trừ rủi ro dị ứng.
        </p>
      </header>

      {/* Filter Controls Card */}
      <section
        style={{
          background: '#ffffff',
          padding: '1.25rem',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label htmlFor="recommend-meal-type" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#4a5568', marginBottom: '0.25rem' }}>
              Bữa ăn:
            </label>
            <select
              id="recommend-meal-type"
              value={mealType}
              onChange={e => setMealType(e.target.value as MealType | 'all')}
              style={{ width: '100%', padding: '0.45rem', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff' }}
            >
              <option value="all">Tất cả bữa ăn</option>
              <option value="breakfast">Bữa sáng</option>
              <option value="lunch">Bữa trưa</option>
              <option value="dinner">Bữa tối</option>
              <option value="snack">Ăn nhẹ</option>
            </select>
          </div>

          <div>
            <label htmlFor="recommend-calorie-level" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#4a5568', marginBottom: '0.25rem' }}>
              Nhu cầu Calo:
            </label>
            <select
              id="recommend-calorie-level"
              value={calorieLevel}
              onChange={e => setCalorieLevel(e.target.value as CalorieLevel | 'all')}
              style={{ width: '100%', padding: '0.45rem', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff' }}
            >
              <option value="all">Mọi mức calo</option>
              <option value="low">Ít calo / Eat clean (≤ 400 kcal)</option>
              <option value="medium">Vừa phải (400 - 700 kcal)</option>
              <option value="high">Nhiều calo / Năng lượng (&gt; 700 kcal)</option>
            </select>
          </div>


          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#4a5568', marginBottom: '0.25rem' }}>
              Số suất ăn:
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={servings}
              onChange={e => setServings(parseInt(e.target.value, 10) || 1)}
              style={{ width: '100%', padding: '0.45rem', borderRadius: '4px', border: '1px solid #cbd5e0', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.25rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#4a5568', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={onlyOnHand}
              onChange={e => setOnlyOnHand(e.target.checked)}
            />
            Chỉ gợi ý món kho đã đủ (100% on-hand)
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#4a5568', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={includeDrinks}
              onChange={e => setIncludeDrinks(e.target.checked)}
            />
            Kèm gợi ý đồ uống
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#4a5568', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={useSynthetic}
              onChange={e => setUseSynthetic(e.target.checked)}
            />
            Chế độ kiểm thử (Synthetic Fixtures)
          </label>
        </div>

        <button
          type="button"
          onClick={handleRecommend}
          style={{
            padding: '0.6rem 1.5rem',
            background: '#3182ce',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          🔍 Tìm Gợi ý Món Ăn
        </button>
      </section>

      {/* Results Section */}
      {hasSearched && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>
              Kết quả gợi ý ({suggestions.length})
            </h2>
          </div>

          {suggestions.length === 0 ? (
            <div style={{ padding: '2rem', background: '#f7fafc', borderRadius: '8px', border: '1px dashed #cbd5e0', textAlign: 'center', color: '#718096' }}>
              <p style={{ margin: 0, fontWeight: 600, color: '#4a5568' }}>
                {!useSynthetic
                  ? 'Chế độ công khai hiện chưa có công thức kiểm duyệt nào được phát hành.'
                  : 'Không tìm thấy món ăn phù hợp với tiêu chí đã chọn.'}
              </p>
              {blocked.length > 0 && (
                <div style={{ marginTop: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#c53030' }}>
                  <strong>Các món bị chặn do điều kiện an toàn/suất ăn:</strong>
                  <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1.25rem' }}>
                    {blocked.map(b => (
                      <li key={b.recipeId}>{recipeMap.get(b.recipeId)?.titleVi ?? b.recipeId}: {b.reasons.join('; ')}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {suggestions.map(s => {
                const r: Recipe | undefined = recipeMap.get(s.recipeId);
                const badgeColor = s.availability === 'sufficient' ? '#2f855a' : s.availability === 'shortage' ? '#c05621' : '#718096';
                const badgeBg = s.availability === 'sufficient' ? '#c6f6d5' : s.availability === 'shortage' ? '#feebc8' : '#edf2f7';
                const badgeLabel = s.availability === 'sufficient' ? 'Đủ nguyên liệu' : s.availability === 'shortage' ? 'Thiếu một phần' : 'Cần kiểm kho';

                return (
                  <div
                    key={s.recipeId}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#2b6cb0' }}>
                          {r?.titleVi ?? s.recipeId}
                        </h3>
                        <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.45rem', borderRadius: '4px', background: badgeBg, color: badgeColor, fontWeight: 600 }}>
                          {badgeLabel}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#718096', marginBottom: '0.75rem' }}>
                        <span>Loại: {s.kind === 'optional_drink' ? 'Đồ uống kèm' : 'Món ăn'}</span>
                        {r && <span> | Thời gian nấu: {r.cookMinutes}p</span>}
                      </div>

                      {/* Ingredient coverage details */}
                      <div style={{ fontSize: '0.8rem', color: '#4a5568', marginBottom: '1rem', borderTop: '1px solid #edf2f7', paddingTop: '0.5rem' }}>
                        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Tình trạng nguyên liệu:</div>
                        <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                          {s.lines.map(line => {
                            const ing: Ingredient | undefined = ingredientMap.get(line.ingredientId);
                            return (
                              <li key={line.ingredientId} style={{ marginBottom: '0.2rem' }}>
                                {ing?.nameVi ?? line.ingredientId}: cần {line.required.value} {line.required.unit}
                                {line.missingEligibleLot ? (
                                  <span style={{ color: '#d69e2e' }}> (chưa có trong kho)</span>
                                ) : line.knownStockGap && line.knownStockGap.value > 0 ? (
                                  <span style={{ color: '#e53e3e' }}> (thiếu {line.knownStockGap.value} {line.knownStockGap.unit})</span>
                                ) : (
                                  <span style={{ color: '#2f855a' }}> (đủ trong kho)</span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>

                    {onSelectRecipeForMenu && (
                      <button
                        type="button"
                        onClick={() => onSelectRecipeForMenu(s.recipeId)}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          background: '#edf2f7',
                          border: '1px solid #cbd5e0',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          color: '#2b6cb0',
                          fontWeight: 600,
                          fontSize: '0.85rem',
                        }}
                      >
                        + Thêm vào thực đơn
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

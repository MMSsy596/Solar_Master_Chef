import React, { useState, useMemo, useId } from 'react';
import type { Recipe, Ingredient, Source } from '../../domain/types';
import type { MealType } from '../../domain/recommend';

export interface WikiPageProps {
  recipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  onSelectRecipeForMenu?: (recipeId: string) => void;
  allowFixtures?: boolean;
}

const normalizeStr = (str: string): string =>
  str.normalize('NFC').toLowerCase().trim();

export const WikiPage: React.FC<WikiPageProps> = ({
  recipes,
  ingredients,
  sources,
  onSelectRecipeForMenu,
  allowFixtures = true,
}) => {
  const searchInputId = useId();
  const mealSelectId = useId();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMeal, setSelectedMeal] = useState<string>('all');
  const [showFixtures, setShowFixtures] = useState<boolean>(allowFixtures);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const ingredientMap = useMemo(
    () => new Map(ingredients.map(i => [i.id, i])),
    [ingredients]
  );
  const sourceMap = useMemo(
    () => new Map(sources.map(s => [s.id, s])),
    [sources]
  );

  // Filter recipes:
  // Strictly only show status === 'verified' | 'published' (public)
  // or 'fixture' when showFixtures is true.
  const eligibleRecipes = useMemo(() => {
    return recipes.filter(r => {
      if (r.status === 'verified' || r.status === 'published') return true;
      if (showFixtures && r.status === 'fixture') return true;
      return false;
    });
  }, [recipes, showFixtures]);

  const filteredRecipes = useMemo(() => {
    const q = normalizeStr(searchTerm);
    return eligibleRecipes.filter(r => {
      if (selectedMeal !== 'all' && !r.mealTypes.includes(selectedMeal as MealType)) {
        return false;
      }
      if (!q) return true;
      const title = normalizeStr(r.titleVi);
      const matchedIngredient = r.ingredients.some(ri => {
        const ing = ingredientMap.get(ri.ingredientId);
        return ing && normalizeStr(ing.nameVi).includes(q);
      });
      return title.includes(q) || matchedIngredient;
    });
  }, [eligibleRecipes, searchTerm, selectedMeal, ingredientMap]);

  const activeRecipe = useMemo(() => {
    if (!selectedRecipeId) return null;
    return eligibleRecipes.find(r => r.id === selectedRecipeId) ?? null;
  }, [eligibleRecipes, selectedRecipeId]);

  return (
    <div className="wiki-page" style={{ maxWidth: '100%', padding: '1rem' }}>
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.75rem', color: '#1a202c' }}>
          📖 Wiki Công thức Nấu ăn
        </h1>
        <p style={{ margin: 0, color: '#4a5568', fontSize: '0.9rem' }}>
          Tra cứu công thức chuẩn tiếng Việt, hướng dẫn chi tiết từng bước và định lượng nguyên liệu.
        </p>
      </header>

      {/* Search & Filter Bar */}
      <section
        style={{
          background: '#ffffff',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <form
          role="search"
          onSubmit={e => e.preventDefault()}
          style={{ display: 'flex', gap: '0.5rem', flex: '1 1 280px', flexWrap: 'wrap' }}
        >
          <div style={{ flex: '1 1 200px' }}>
            <label htmlFor={searchInputId} style={{ display: 'none' }}>
              Tìm kiếm công thức
            </label>
            <input
              id={searchInputId}
              type="search"
              placeholder="Tìm theo tên món hoặc nguyên liệu..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.45rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label htmlFor={mealSelectId} style={{ display: 'none' }}>
              Chọn bữa ăn
            </label>
            <select
              id={mealSelectId}
              value={selectedMeal}
              onChange={e => setSelectedMeal(e.target.value)}
              style={{
                padding: '0.45rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                fontSize: '0.9rem',
                background: '#fff',
              }}
            >
              <option value="all">Tất cả bữa ăn</option>
              <option value="breakfast">Bữa sáng</option>
              <option value="lunch">Bữa trưa</option>
              <option value="dinner">Bữa tối</option>
              <option value="snack">Ăn nhẹ</option>
              <option value="drink">Đồ uống</option>
            </select>
          </div>
        </form>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#4a5568', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={showFixtures}
            onChange={e => setShowFixtures(e.target.checked)}
          />
          Xem công thức kiểm thử (Fixtures)
        </label>
      </section>

      {/* Main Content Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: activeRecipe ? 'repeat(auto-fit, minmax(320px, 1fr))' : '1fr', gap: '1.5rem' }}>

        {/* Recipe List */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#2d3748' }}>
              Danh sách món ăn ({filteredRecipes.length})
            </h2>
          </div>

          {filteredRecipes.length === 0 ? (
            <div
              style={{
                background: '#f7fafc',
                padding: '2rem 1.5rem',
                borderRadius: '8px',
                border: '1px dashed #cbd5e0',
                textAlign: 'center',
                color: '#718096',
              }}
            >
              <p style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: 600, color: '#4a5568' }}>
                {eligibleRecipes.length === 0
                  ? 'Hiện chưa có công thức nào được kiểm duyệt xuất bản chính thức.'
                  : 'Không tìm thấy công thức nào khớp với từ khóa tìm kiếm.'}
              </p>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>
                {eligibleRecipes.length === 0
                  ? 'Toàn bộ 30 công thức nghiên cứu thực phẩm đang được giữ ở chế độ kiểm toán QA HOLD theo đúng quy chế an toàn. Bạn có thể bật tùy chọn "Xem công thức kiểm thử (Fixtures)" để trải nghiệm hệ thống.'
                  : 'Hãy thử tìm bằng từ khóa khác hoặc bỏ chọn bộ lọc bữa ăn.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {filteredRecipes.map(r => {
                const isSelected = selectedRecipeId === r.id;
                return (
                  <article
                    key={r.id}
                    onClick={() => setSelectedRecipeId(r.id)}
                    style={{
                      background: isSelected ? '#ebf8ff' : '#ffffff',
                      border: isSelected ? '2px solid #3182ce' : '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '1rem',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      transition: 'all 0.15s ease-in-out',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#2b6cb0' }}>{r.titleVi}</h3>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '0.15rem 0.4rem',
                          borderRadius: '4px',
                          background: r.status === 'fixture' ? '#edf2f7' : '#c6f6d5',
                          color: r.status === 'fixture' ? '#4a5568' : '#22543d',
                          fontWeight: 600,
                        }}
                      >
                        {r.status === 'fixture' ? 'Fixture' : 'Verified'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: '#718096', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      <span>⏱️ Nấu: {r.cookMinutes}p</span>
                      <span>👥 Suất: {r.baseServings}</span>
                      <span>🥘 {r.ingredients.length} nguyên liệu</span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                      {r.mealTypes.map(m => (
                        <span key={m} style={{ fontSize: '0.7rem', background: '#f7fafc', padding: '0.1rem 0.35rem', borderRadius: '4px', border: '1px solid #edf2f7', color: '#4a5568' }}>
                          {m}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Recipe Detail Drawer/Card */}
        {activeRecipe && (
          <aside
            style={{
              background: '#ffffff',
              padding: '1.5rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e0',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.35rem', color: '#1a202c' }}>
                  {activeRecipe.titleVi}
                </h2>
                <div style={{ fontSize: '0.85rem', color: '#718096' }}>
                  Khẩu phần chuẩn: {activeRecipe.baseServings} suất (từ {activeRecipe.minServings} đến {activeRecipe.maxServings} suất)
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecipeId(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#a0aec0' }}
                title="Đóng chi tiết"
              >
                ✕
              </button>
            </div>

            {onSelectRecipeForMenu && (
              <button
                type="button"
                onClick={() => onSelectRecipeForMenu(activeRecipe.id)}
                style={{
                  width: '100%',
                  padding: '0.55rem 1rem',
                  background: '#3182ce',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  marginBottom: '1.25rem',
                }}
              >
                + Thêm món này vào thực đơn
              </button>
            )}

            {/* Ingredients section */}
            <section style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#2d3748', borderBottom: '1px solid #edf2f7', paddingBottom: '0.25rem' }}>
                🥕 Nguyên liệu cần dùng
              </h3>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#4a5568' }}>
                {activeRecipe.ingredients.map(ing => {
                  const ingObj = ingredientMap.get(ing.ingredientId);
                  return (
                    <li key={ing.ingredientId} style={{ marginBottom: '0.35rem' }}>
                      <strong>{ingObj?.nameVi ?? ing.ingredientId}</strong>: {ing.quantity.value} {ing.quantity.unit}
                      {ing.role === 'main' && ' (chính)'}
                      {ing.scaling === 'review' && ' (cần kiểm tra khi đổi suất)'}
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Steps section */}
            <section style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#2d3748', borderBottom: '1px solid #edf2f7', paddingBottom: '0.25rem' }}>
                👨‍🍳 Các bước thực hiện
              </h3>
              <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#4a5568' }}>
                {activeRecipe.steps.map(step => (
                  <li key={step.id} style={{ marginBottom: '0.6rem' }}>
                    <div style={{ fontWeight: 600, color: '#2b6cb0' }}>{step.titleVi}</div>
                    {step.instructionVi && <p style={{ margin: '0.15rem 0', color: '#4a5568' }}>{step.instructionVi}</p>}
                    <div style={{ fontSize: '0.75rem', color: '#718096' }}>
                      ⏱️ {step.activeMinutes} phút chủ động
                      {step.passiveMinutes ? ` + ${step.passiveMinutes} phút chờ` : ''}
                      {step.equipment.length > 0 ? ` | Thiết bị: ${step.equipment.join(', ')}` : ''}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Source Reference */}
            {activeRecipe.sourceIds.length > 0 && (
              <footer style={{ borderTop: '1px solid #edf2f7', paddingTop: '0.75rem', fontSize: '0.75rem', color: '#718096' }}>
                <span>Nguồn tham khảo: </span>
                {activeRecipe.sourceIds.map(sId => {
                  const src = sourceMap.get(sId);
                  return (
                    <span key={sId} style={{ marginRight: '0.5rem' }}>
                      {src?.title ?? sId}
                    </span>
                  );
                })}
              </footer>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

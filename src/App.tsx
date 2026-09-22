import { useState } from 'react';
import { defaultCatalogBundle } from './data/defaultCatalog';
import type { AllocationResult, InventoryLot, MenuSelection } from './domain/types';
import type { PurchasePlan } from './domain/shopping';
import { MenuPage } from './pages/Menu';
import { RecommendPage } from './features/recommend/RecommendPage';
import { ChecklistPage } from './features/checklist/ChecklistPage';
import { WikiPage } from './features/wiki/WikiPage';
import './style.css';

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'menu' | 'recommend' | 'checklist' | 'wiki'>('home');

  // Shared catalog and user session state
  const catalog = defaultCatalogBundle;
  const catalogRevision = 'rev-20260921-mvp';

  const [inventorySnapshot] = useState<InventoryLot[]>([
    {
      schemaVersion: 1,
      id: 'lot-default-egg',
      ingredientId: 'egg-chicken-raw',
      form: 'raw-whole-in-shell-size-unspecified',
      stock: { kind: 'known', quantity: { value: 6, unit: 'piece' } },
      safetyStatus: 'safe',
    },
    {
      schemaVersion: 1,
      id: 'lot-default-tomato',
      ingredientId: 'tomato-fresh-raw',
      form: 'raw-fresh-whole',
      stock: { kind: 'known', quantity: { value: 500, unit: 'g' } },
      safetyStatus: 'safe',
    },
    {
      schemaVersion: 1,
      id: 'lot-default-rice',
      ingredientId: 'rice-regular-dry',
      form: 'dry-milled-grain',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } },
      safetyStatus: 'safe',
    },
  ]);

  const [selections, setSelections] = useState<MenuSelection[]>([
    {
      schemaVersion: 1,
      selectionId: 'sel-default-dish',
      recipeId: 'fixture-egg-tomato',
      servings: 4,
    },
  ]);

  const [asOfDate] = useState<string>('2026-09-21');
  const [currentAllocation, setCurrentAllocation] = useState<AllocationResult | null>(null);
  const [currentPurchasePlan, setCurrentPurchasePlan] = useState<PurchasePlan | null>(null);

  // Jump handlers
  const handleSelectRecipeForMenu = (recipeId: string) => {
    const r = catalog.recipes.find(rc => rc.id === recipeId);
    if (!r) return;
    const newSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: `sel-${Math.random().toString(36).substring(2, 8)}`,
      recipeId: r.id,
      servings: r.baseServings,
    };
    setSelections(prev => [...prev, newSel]);
    setActiveTab('menu');
  };

  const handleNavigateToChecklist = (alloc: AllocationResult, plan?: PurchasePlan) => {
    setCurrentAllocation(alloc);
    setCurrentPurchasePlan(plan ?? null);
    setActiveTab('checklist');
  };

  return (
    <div className="solar-master-chef-app">
      {/* Sticky Header Navigation */}
      <header className="app-header">
        <nav className="nav-container">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="brand-title"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            🍳 Solar Master Chef
          </button>

          <div className="nav-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'home'}
              className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => setActiveTab('home')}
            >
              🏠 Trang chủ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'menu'}
              className={`nav-btn ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              📋 Thực đơn & Kho
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recommend'}
              className={`nav-btn ${activeTab === 'recommend' ? 'active' : ''}`}
              onClick={() => setActiveTab('recommend')}
            >
              💡 Gợi ý món
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'checklist'}
              className={`nav-btn ${activeTab === 'checklist' ? 'active' : ''}`}
              onClick={() => setActiveTab('checklist')}
            >
              ✅ Mua & Nấu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wiki'}
              className={`nav-btn ${activeTab === 'wiki' ? 'active' : ''}`}
              onClick={() => setActiveTab('wiki')}
            >
              📖 Wiki công thức
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content View */}
      <main className="app-main">
        {activeTab === 'home' && (
          <div>
            <section className="home-hero">
              <h1 style={{ margin: '0 0 0.75rem 0', fontSize: '2.25rem', color: '#c05621' }}>
                Solar Master Chef
              </h1>
              <p style={{ fontSize: '1.15rem', color: '#4a5568', margin: '0 0 1.25rem 0', maxWidth: '42rem' }}>
                Wiki công thức và công cụ tính nguyên liệu đang xây dựng theo tiêu chuẩn an toàn thực phẩm.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  style={{
                    padding: '0.65rem 1.25rem',
                    background: '#dd6b20',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                  }}
                >
                  🚀 Bắt đầu lập thực đơn
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('recommend')}
                  style={{
                    padding: '0.65rem 1.25rem',
                    background: '#ffffff',
                    color: '#2b6cb0',
                    border: '1px solid #cbd5e0',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                  }}
                >
                  💡 Khám phá gợi ý món
                </button>
              </div>
            </section>

            {/* MVP Feature Cards */}
            <div className="feature-grid">
              <div className="feature-card">
                <div>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>📋</div>
                  <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#2d3748' }}>
                    Thực đơn & Quản lý Kho tồn
                  </h2>
                  <p style={{ margin: 0, color: '#718096', fontSize: '0.85rem' }}>
                    Nhập lượng nguyên liệu sẵn có, chọn món ăn và số suất ăn. Tự động tính toán phân bổ kho bất biến (T06) mà không làm mất tính toàn vẹn của dữ liệu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  style={{ marginTop: '1rem', padding: '0.45rem', background: '#edf2f7', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', color: '#2b6cb0', fontWeight: 600, fontSize: '0.85rem' }}
                >
                  Xem Thực đơn ➔
                </button>
              </div>

              <div className="feature-card">
                <div>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>💡</div>
                  <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#2d3748' }}>
                    Gợi ý Món ăn Thông minh (T07)
                  </h2>
                  <p style={{ margin: 0, color: '#718096', fontSize: '0.85rem' }}>
                    Gợi ý các món phù hợp dựa trên nguyên liệu hiện có trong kho, khẩu phần và bữa ăn, cảnh báo dị ứng nghiêm ngặt theo tiêu chuẩn khoa học.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('recommend')}
                  style={{ marginTop: '1rem', padding: '0.45rem', background: '#edf2f7', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', color: '#2b6cb0', fontWeight: 600, fontSize: '0.85rem' }}
                >
                  Xem Gợi ý ➔
                </button>
              </div>

              <div className="feature-card">
                <div>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>🛒</div>
                  <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#2d3748' }}>
                    Danh sách Mua sắm (T08) & Lịch Nấu (T09)
                  </h2>
                  <p style={{ margin: 0, color: '#718096', fontSize: '0.85rem' }}>
                    Tổng hợp chính xác lượng thiếu hụt cần mua, quy tròn theo quy cách đóng gói và lập lịch các bước nấu tuần tự an toàn vệ sinh.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('checklist')}
                  style={{ marginTop: '1rem', padding: '0.45rem', background: '#edf2f7', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', color: '#2b6cb0', fontWeight: 600, fontSize: '0.85rem' }}
                >
                  Xem Checklist ➔
                </button>
              </div>

              <div className="feature-card">
                <div>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>📖</div>
                  <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#2d3748' }}>
                    Wiki Công thức Chuẩn
                  </h2>
                  <p style={{ margin: 0, color: '#718096', fontSize: '0.85rem' }}>
                    Tra cứu công thức chi tiết, nguồn gốc và hướng dẫn từng bước. Chế độ an toàn: công thức chỉ xuất bản khi vượt qua cổng thẩm định QA độc lập.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('wiki')}
                  style={{ marginTop: '1rem', padding: '0.45rem', background: '#edf2f7', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', color: '#2b6cb0', fontWeight: 600, fontSize: '0.85rem' }}
                >
                  Xem Wiki ➔
                </button>
              </div>
            </div>

            {/* Governance & QA Notice Banner */}
            <div style={{ marginTop: '2rem', padding: '1rem', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#718096' }}>
              <strong>🛡️ Trạng thái Thẩm định & An toàn Dữ liệu (MVP):</strong>
              <p style={{ margin: '0.25rem 0 0', lineHeight: 1.5 }}>
                Hệ thống đang hoạt động với 10 định danh nguyên liệu tạm thời, 30 nguồn tham khảo đã đăng ký và các công thức kiểm thử tổng hợp (synthetic fixtures) để kiểm chứng thuật toán. Toàn bộ 30 công thức nấu ăn thực tế đang được giữ ở chế độ kiểm toán QA HOLD theo đúng quy chế an toàn thực phẩm tại AGENTS.md và ADR #59.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <MenuPage
            catalog={catalog}
            catalogRevision={catalogRevision}
            initialLots={inventorySnapshot}
            initialSelections={selections}
            initialAsOfDate={asOfDate}
            onNavigateToChecklist={handleNavigateToChecklist}
          />
        )}

        {activeTab === 'recommend' && (
          <RecommendPage
            catalog={catalog}
            inventorySnapshot={inventorySnapshot}
            asOfDate={asOfDate}
            onSelectRecipeForMenu={handleSelectRecipeForMenu}
          />
        )}

        {activeTab === 'checklist' && (
          <ChecklistPage
            allocation={currentAllocation}
            purchasePlan={currentPurchasePlan}
            selections={selections}
            recipes={catalog.recipes}
            ingredients={catalog.ingredients}
            asOfDate={asOfDate}
            onNavigateToMenu={() => setActiveTab('menu')}
          />
        )}

        {activeTab === 'wiki' && (
          <WikiPage
            recipes={catalog.recipes}
            ingredients={catalog.ingredients}
            sources={catalog.sources}
            onSelectRecipeForMenu={handleSelectRecipeForMenu}
            allowFixtures={true}
          />
        )}
      </main>
    </div>
  );
}

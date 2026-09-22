import { useState } from 'react';
import { defaultCatalogBundle } from './data/defaultCatalog';
import type { AllocationResult, InventoryLot, MenuSelection } from './domain/types';
import type { PurchasePlan } from './domain/shopping';
import { MenuPage } from './pages/Menu';
import { RecommendPage } from './features/recommend/RecommendPage';
import { ChecklistPage } from './features/checklist/ChecklistPage';
import { WikiPage } from './features/wiki/WikiPage';
import { ChefChatAssistant } from './features/chat/ChefChatAssistant';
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
            style={{ background: 'transparent', border: 'none', padding: 0 }}
          >
            <span className="brand-logo-badge">🍳</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ lineHeight: 1.15 }}>Solar Master Chef</div>
              <div style={{ fontSize: '0.68rem', color: '#828d9d', fontWeight: 500, letterSpacing: '0.02em' }}>
                Bếp Trưởng Gia Đình Thông Minh
              </div>
            </div>
          </button>

          <div className="nav-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'home'}
              className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => setActiveTab('home')}
            >
              <span>🏠</span> Trang chủ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'menu'}
              className={`nav-btn ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <span>📋</span> Thực đơn & Kho
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recommend'}
              className={`nav-btn ${activeTab === 'recommend' ? 'active' : ''}`}
              onClick={() => setActiveTab('recommend')}
            >
              <span>💡</span> Gợi ý món
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'checklist'}
              className={`nav-btn ${activeTab === 'checklist' ? 'active' : ''}`}
              onClick={() => setActiveTab('checklist')}
            >
              <span>✅</span> Mua & Nấu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wiki'}
              className={`nav-btn ${activeTab === 'wiki' ? 'active' : ''}`}
              onClick={() => setActiveTab('wiki')}
            >
              <span>📖</span> Wiki công thức
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content View */}
      <main className="app-main">
        {activeTab === 'home' && (
          <div>
            <section className="home-hero">
              <div className="hero-pill-badge">
                <span>🌿</span> Nấu ngon chuẩn vị • Quản lý kho tồn thông minh
              </div>
              <h1 className="hero-title">
                Solar Master Chef
              </h1>
              <p className="hero-subtitle">
                Trợ lý ẩm thực thông minh giúp bạn tối ưu hóa nguyên liệu sẵn có, gợi ý món ăn theo khẩu vị và lượng calo, lập danh sách đi chợ và lịch trình nấu nướng tuần tự khoa học.
                (Hệ thống Wiki công thức và công cụ tính nguyên liệu đang xây dựng theo tiêu chuẩn an toàn thực phẩm cao nhất).
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className="btn-primary"
                >
                  <span>🚀</span> Bắt đầu lập thực đơn
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('recommend')}
                  className="btn-secondary"
                >
                  <span>💡</span> Khám phá gợi ý món
                </button>
              </div>

              {/* Thống kê nhanh nổi bật */}
              <div className="hero-stats-row">
                <div className="hero-stat-item">
                  <span className="stat-number">12+</span>
                  <div className="stat-label">
                    Món ngon gia đình<br />kinh điển Việt Nam
                  </div>
                </div>
                <div className="hero-stat-item">
                  <span className="stat-number">22+</span>
                  <div className="stat-label">
                    Nguyên liệu tươi sạch<br />kèm mẹo chọn mua
                  </div>
                </div>
                <div className="hero-stat-item">
                  <span className="stat-number">100%</span>
                  <div className="stat-label">
                    Phân bổ kho bất biến<br />& Lập lịch nấu tối ưu
                  </div>
                </div>
              </div>
            </section>

            {/* Trợ lý Bếp Trưởng tương tác tự nhiên */}
            <ChefChatAssistant
              catalog={catalog}
              onSelectRecipeForMenu={handleSelectRecipeForMenu}
            />

            {/* MVP Feature Cards */}
            <div className="feature-grid">
              <div className="feature-card">
                <div>
                  <div className="card-icon-bubble">📋</div>
                  <h2 className="card-title">
                    Thực đơn & Quản lý Kho tồn
                  </h2>
                  <p className="card-desc">
                    Nhập lượng nguyên liệu sẵn có, chọn món ăn và số suất ăn. Tự động tính toán phân bổ kho bất biến (T06) và gợi ý xử lý khi dư hoặc thiếu nguyên liệu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className="card-action-btn"
                >
                  <span>Xem Thực đơn & Kho</span>
                  <span>➔</span>
                </button>
              </div>

              <div className="feature-card">
                <div>
                  <div className="card-icon-bubble">💡</div>
                  <h2 className="card-title">
                    Gợi ý Món ăn Thông minh
                  </h2>
                  <p className="card-desc">
                    Tìm món phù hợp theo nguyên liệu trong tủ lạnh, bữa ăn (sáng/trưa/tối) và bộ lọc calo (Ít / Vừa / Nhiều calo) với cơ chế an toàn dị ứng fail-closed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('recommend')}
                  className="card-action-btn"
                >
                  <span>Khám phá Gợi ý món</span>
                  <span>➔</span>
                </button>
              </div>

              <div className="feature-card">
                <div>
                  <div className="card-icon-bubble">🛒</div>
                  <h2 className="card-title">
                    Danh sách Mua & Lịch Nấu
                  </h2>
                  <p className="card-desc">
                    Tổng hợp chính xác lượng thiếu cần mua, mẹo chọn mua tươi ngon, phân công đi chợ theo nhóm và lập lịch các bước nấu tuần tự (DAG) tiết kiệm thời gian.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('checklist')}
                  className="card-action-btn"
                >
                  <span>Xem Mua sắm & Nấu</span>
                  <span>➔</span>
                </button>
              </div>

              <div className="feature-card">
                <div>
                  <div className="card-icon-bubble">📖</div>
                  <h2 className="card-title">
                    Wiki Công thức & Nguyên liệu
                  </h2>
                  <p className="card-desc">
                    Tra cứu nguyên liệu chuẩn hóa, phân loại khoa học, trích dẫn nguồn gốc xuất xứ rõ ràng và cẩm nang kinh nghiệm bảo quản thực phẩm.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('wiki')}
                  className="card-action-btn"
                >
                  <span>Tra cứu Wiki</span>
                  <span>➔</span>
                </button>
              </div>
            </div>

            {/* Governance & QA Notice Banner */}
            <div style={{ marginTop: '2.5rem', padding: '1.25rem 1.5rem', background: '#ffffff', borderRadius: '16px', border: '1px solid #ebe5dc', fontSize: '0.85rem', color: '#525c6a', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#1c222c', marginBottom: '0.35rem' }}>
                <span>🛡️</span> Trạng thái Thẩm định & An toàn Dữ liệu (MVP):
              </div>
              <p style={{ margin: 0, lineHeight: 1.6 }}>
                Hệ thống vận hành với danh mục nguyên liệu chuẩn hóa, các công thức được kiểm chứng thuật toán toán học bất biến, và cẩm nang kinh nghiệm chọn mua tươi sạch. Toàn bộ 30 hồ sơ nghiên cứu gốc đang được bảo quản và kiểm duyệt độc lập theo đúng quy chế an toàn thực phẩm tại AGENTS.md.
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
          <div className="recommend-tab-container">
            <ChefChatAssistant
              catalog={catalog}
              onSelectRecipeForMenu={handleSelectRecipeForMenu}
            />
            <div style={{ margin: '2.5rem 0 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.2rem' }}>⚙️</span>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-main)' }}>
                Hoặc tinh chỉnh theo bộ lọc chi tiết:
              </h3>
            </div>
            <RecommendPage
              catalog={catalog}
              inventorySnapshot={inventorySnapshot}
              asOfDate={asOfDate}
              onSelectRecipeForMenu={handleSelectRecipeForMenu}
            />
          </div>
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

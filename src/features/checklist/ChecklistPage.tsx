import React, { useState, useMemo, useEffect } from 'react';
import type { AllocationResult, MenuSelection, Recipe, Ingredient } from '../../domain/types';
import type { PurchasePlan } from '../../domain/shopping';
import { scheduleCooking, type ScheduleOutput } from '../../domain/schedule';
import { RatingComponent } from '../rating/RatingComponent';
import { getIngredientSelectionTip } from '../../data/defaultCatalog';
import {
  encodeShoppingSharePayload,
  decodeShoppingSharePayload,
  type ShoppingSharePayload,
} from './groupShopping';

export interface ChecklistPageProps {
  allocation: AllocationResult | null;
  purchasePlan?: PurchasePlan | null;
  selections: MenuSelection[];
  recipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  asOfDate?: string;
  onNavigateToMenu?: () => void;
}

export const ChecklistPage: React.FC<ChecklistPageProps> = ({
  allocation,
  purchasePlan,
  selections,
  recipes,
  ingredients,
  asOfDate = '2026-09-21',
  onNavigateToMenu,
}) => {
  const [checkedShoppingIds, setCheckedShoppingIds] = useState<Set<string>>(new Set());
  const [checkedStepKeys, setCheckedStepKeys] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'shopping' | 'cooking' | 'rating'>('shopping');
  const [expandedTipIds, setExpandedTipIds] = useState<Set<string>>(new Set());

  // Nhóm phân công mua sắm (Group Shopping)
  const [members, setMembers] = useState<string[]>(['Bản thân']);
  const [newMemberName, setNewMemberName] = useState<string>('');
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [filterMember, setFilterMember] = useState<string>('all');
  const [showGroupPanel, setShowGroupPanel] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [shareCodeInput, setShareCodeInput] = useState<string>('');
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  // Tự động giải mã nếu người dùng mở liên kết có hash #share=...
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#share=')) {
      const encoded = hash.slice(7);
      const decoded = decodeShoppingSharePayload(encoded);
      if (decoded) {
        setMembers(decoded.members);
        setAssignments(decoded.assignments);
        setCheckedShoppingIds(new Set(decoded.completedIds));
        setShareNotice('Đã tải danh sách phân công được chia sẻ từ liên kết!');
      }
    }
  }, []);



  const ingredientMap = useMemo(
    () => new Map(ingredients.map(i => [i.id, i])),
    [ingredients]
  );
  const recipeMap = useMemo(
    () => new Map(recipes.map(r => [r.id, r])),
    [recipes]
  );

  // Compute Cooking Schedule via T09 scheduler
  const scheduleResult: ScheduleOutput | null = useMemo(() => {
    if (selections.length === 0) return null;

    // Generate basic sidecar annotations for selected recipes
    const sidecarAnnotations: Record<string, { stage: 'prep' | 'cook' | 'rest' | 'serve'; handlingType?: 'raw' | 'cooked'; passiveMinutes?: number }> = {};
    for (const sel of selections) {
      const r = recipeMap.get(sel.recipeId);
      if (!r) continue;
      for (const step of r.steps) {
        const key = `${sel.selectionId}:${step.id}`;
        // Map stage based on step id/title or default to cook/prep
        const isPrep = step.id.includes('prep') || /sơ chế|chuẩn bị/i.test(step.titleVi);
        sidecarAnnotations[key] = {
          stage: isPrep ? 'prep' : 'cook',
          handlingType: isPrep ? 'raw' : 'cooked',
          passiveMinutes: step.passiveMinutes ?? 0,
        };
      }
    }

    const res = scheduleCooking({
      catalog: { recipes: recipes as Recipe[] },
      selections,
      startTimeIso: `${asOfDate || '2026-09-21'}T10:00:00Z`,
      timeZone: 'Asia/Ho_Chi_Minh',
      sidecarAnnotations,
    });

    return res.ok ? res.value : null;
  }, [selections, recipes, recipeMap, asOfDate]);

  const toggleShoppingCheck = (ingredientId: string) => {
    setCheckedShoppingIds(prev => {
      const next = new Set(prev);
      if (next.has(ingredientId)) next.delete(ingredientId);
      else next.add(ingredientId);
      return next;
    });
  };

  const toggleStepCheck = (stepKey: string) => {
    setCheckedStepKeys(prev => {
      const next = new Set(prev);
      if (next.has(stepKey)) next.delete(stepKey);
      else next.add(stepKey);
      return next;
    });
  };

  const toggleTip = (id: string) => {
    setExpandedTipIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };


  // Filter shopping lines: only lines with shortage > 0 or unknownStock
  const shoppingItems = useMemo(() => {
    if (!allocation) return [];
    return allocation.shopping.lines.filter(l => l.shortage.value > 0 || l.unknownStock);
  }, [allocation]);

  return (
    <div className="checklist-page" style={{ maxWidth: '100%', padding: '1rem' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.75rem', color: '#1a202c' }}>
            ✅ Danh sách Mua sắm & Nấu nướng
          </h1>
          <p style={{ margin: 0, color: '#4a5568', fontSize: '0.9rem' }}>
            Theo dõi danh sách nguyên liệu cần mua khi đi chợ, từng bước nấu tuần tự và đánh giá sau bữa ăn.
          </p>
        </div>

        {onNavigateToMenu && (
          <button
            type="button"
            onClick={onNavigateToMenu}
            style={{
              padding: '0.45rem 0.9rem',
              background: '#edf2f7',
              border: '1px solid #cbd5e0',
              borderRadius: '6px',
              color: '#2d3748',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            ← Quay lại Thực đơn
          </button>
        )}
      </header>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setActiveTab('shopping')}
          style={{
            padding: '0.65rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'shopping' ? '3px solid #3182ce' : '3px solid transparent',
            color: activeTab === 'shopping' ? '#2b6cb0' : '#718096',
            fontWeight: 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
          }}
        >
          🛒 Cần Mua Sắm ({shoppingItems.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cooking')}
          style={{
            padding: '0.65rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'cooking' ? '3px solid #3182ce' : '3px solid transparent',
            color: activeTab === 'cooking' ? '#2b6cb0' : '#718096',
            fontWeight: 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
          }}
        >
          ⏱️ Lịch Nấu Tuần Tự ({scheduleResult?.timeline?.length ?? 0})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rating')}
          style={{
            padding: '0.65rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'rating' ? '3px solid #3182ce' : '3px solid transparent',
            color: activeTab === 'rating' ? '#2b6cb0' : '#718096',
            fontWeight: 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
          }}
        >
          ⭐ Đánh Giá Món Ăn ({selections.length})
        </button>
      </div>

      {/* Tab Content: Shopping */}
      {activeTab === 'shopping' && (
        <section>
          {/* Thông báo tải link chia sẻ */}
          {shareNotice && (
            <div style={{ marginBottom: '1rem', padding: '0.6rem 0.9rem', background: '#ebf8ff', border: '1px solid #bee3f8', borderRadius: '6px', color: '#2b6cb0', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>ℹ️ {shareNotice}</span>
              <button
                type="button"
                onClick={() => setShareNotice(null)}
                style={{ background: 'transparent', border: 'none', color: '#2b6cb0', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>
                Danh sách nguyên liệu cần mua
              </h2>
              <span style={{ fontSize: '0.85rem', color: '#718096' }}>
                Đã mua: {checkedShoppingIds.size} / {shoppingItems.length} món
              </span>
            </div>

            {/* Các nút thao tác nhóm và chia sẻ */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowGroupPanel(prev => !prev)}
                style={{
                  padding: '0.35rem 0.75rem',
                  background: showGroupPanel ? '#e2e8f0' : '#f7fafc',
                  border: '1px solid #cbd5e0',
                  borderRadius: '6px',
                  color: '#2d3748',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                👥 {showGroupPanel ? 'Ẩn phân công nhóm' : 'Phân công nhóm'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowShareModal(true);
                  setCopiedNotice(false);
                }}
                style={{
                  padding: '0.35rem 0.75rem',
                  background: '#3182ce',
                  border: '1px solid #2b6cb0',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🔗 Chia sẻ danh sách
              </button>
            </div>
          </div>

          {/* Panel Phân công nhóm */}
          {showGroupPanel && (
            <div style={{ marginBottom: '1.25rem', padding: '1rem', background: '#f7fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <div style={{ fontWeight: 600, color: '#2d3748', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                👥 Thành viên nhóm mua sắm:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                {members.map(m => (
                  <span
                    key={m}
                    style={{
                      padding: '0.2rem 0.6rem',
                      background: '#edf2f7',
                      border: '1px solid #cbd5e0',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      color: '#2d3748',
                      fontWeight: 500,
                    }}
                  >
                    👤 {m}
                  </span>
                ))}
              </div>

              {/* Form thêm thành viên */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <input
                  type="text"
                  placeholder="Tên thành viên mới (vd: Nam, Mẹ...)"
                  value={newMemberName}
                  onChange={e => setNewMemberName(e.target.value)}
                  style={{ padding: '0.3rem 0.6rem', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '0.85rem', minWidth: '200px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = newMemberName.trim();
                    if (trimmed && !members.includes(trimmed)) {
                      setMembers(prev => [...prev, trimmed]);
                      setNewMemberName('');
                    }
                  }}
                  style={{ padding: '0.3rem 0.65rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                >
                  + Thêm
                </button>
              </div>

              {/* Bộ lọc theo người phụ trách */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                <label htmlFor="filter-member-select" style={{ fontWeight: 600, color: '#4a5568' }}>
                  Lọc theo người:
                </label>
                <select
                  id="filter-member-select"
                  value={filterMember}
                  onChange={e => setFilterMember(e.target.value)}
                  style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '0.85rem' }}
                >
                  <option value="all">Tất cả ({shoppingItems.length})</option>
                  {members.map(m => {
                    const count = shoppingItems.filter(item => (assignments[item.ingredientId] || 'Bản thân') === m).length;
                    return (
                      <option key={m} value={m}>
                        {m} ({count})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          )}

          {/* Modal chia sẻ danh sách */}
          {showShareModal && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                padding: '1rem',
              }}
            >
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: '8px',
                  maxWidth: '520px',
                  width: '100%',
                  padding: '1.5rem',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                }}
              >
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#2d3748', fontSize: '1.15rem' }}>
                  🔗 Liên kết chia sẻ danh sách
                </h3>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#718096' }}>
                  Dữ liệu mua sắm và phân công được mã hóa trực tiếp trong liên kết. Người nhận chỉ cần mở link là xem được danh sách ngay mà không cần tài khoản hay máy chủ!
                </p>

                {/* Khối link chia sẻ */}
                {(() => {
                  const payload: ShoppingSharePayload = {
                    version: 1,
                    title: 'Danh sách đi chợ',
                    asOfDate,
                    members,
                    assignments,
                    completedIds: Array.from(checkedShoppingIds),
                  };
                  const code = encodeShoppingSharePayload(payload);
                  const shareUrl = typeof window !== 'undefined'
                    ? `${window.location.origin}${window.location.pathname}#share=${code}`
                    : `#share=${code}`;

                  return (
                    <div style={{ marginBottom: '1rem' }}>
                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        style={{
                          width: '100%',
                          padding: '0.4rem 0.6rem',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e0',
                          fontSize: '0.8rem',
                          background: '#edf2f7',
                          color: '#4a5568',
                          boxSizing: 'border-box',
                          marginBottom: '0.5rem',
                        }}
                      />
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (navigator.clipboard?.writeText) {
                              navigator.clipboard.writeText(shareUrl);
                              setCopiedNotice(true);
                              setTimeout(() => setCopiedNotice(false), 3000);
                            }
                          }}
                          style={{
                            padding: '0.4rem 0.8rem',
                            background: '#3182ce',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                          }}
                        >
                          📋 Sao chép liên kết
                        </button>
                        {copiedNotice && (
                          <span style={{ color: '#38a169', fontSize: '0.85rem', fontWeight: 600 }}>
                            ✓ Đã sao chép vào bộ nhớ tạm!
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Nhập mã từ người khác */}
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '1rem' }}>
                  <div style={{ fontWeight: 600, color: '#2d3748', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                    📥 Nhập liên kết hoặc mã chia sẻ từ thành viên khác:
                  </div>
                  <input
                    type="text"
                    placeholder="Dán URL hoặc chuỗi mã #share=..."
                    value={shareCodeInput}
                    onChange={e => setShareCodeInput(e.target.value)}
                    style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '0.85rem', boxSizing: 'border-box', marginBottom: '0.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      let code = shareCodeInput.trim();
                      if (code.includes('#share=')) {
                        code = code.split('#share=')[1];
                      }
                      const decoded = decodeShoppingSharePayload(code);
                      if (decoded) {
                        setMembers(decoded.members);
                        setAssignments(decoded.assignments);
                        setCheckedShoppingIds(new Set(decoded.completedIds));
                        setShowShareModal(false);
                        setShareNotice('Đã nhập và đồng bộ danh sách chia sẻ thành công!');
                      } else {
                        alert('Mã chia sẻ không hợp lệ hoặc dữ liệu bị hỏng.');
                      }
                    }}
                    style={{ padding: '0.35rem 0.75rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                  >
                    Tải danh sách này
                  </button>
                </div>

                <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() => setShowShareModal(false)}
                    style={{
                      padding: '0.4rem 0.8rem',
                      background: '#e2e8f0',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#4a5568',
                    }}
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          )}

          {!allocation ? (
            <div style={{ padding: '2rem', background: '#f7fafc', borderRadius: '8px', border: '1px dashed #cbd5e0', textAlign: 'center', color: '#718096' }}>
              <p style={{ margin: 0, fontWeight: 600 }}>Chưa có thực đơn nào được phân bổ kho.</p>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>Vui lòng vào tab "Thực đơn & Kho" để chọn món và tính toán phân bổ.</p>
            </div>
          ) : shoppingItems.length === 0 ? (
            <div style={{ padding: '2rem', background: '#f0fff4', borderRadius: '8px', border: '1px solid #c6f6d5', textAlign: 'center', color: '#22543d' }}>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '1.1rem' }}>🎉 Kho đã có đủ toàn bộ nguyên liệu!</p>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>Bạn không cần phải mua thêm bất kỳ nguyên liệu nào.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {shoppingItems
                .filter(item => {
                  if (filterMember === 'all') return true;
                  const assignee = assignments[item.ingredientId] || 'Bản thân';
                  return assignee === filterMember;
                })
                .map(item => {
                const isChecked = checkedShoppingIds.has(item.ingredientId);
                const ing = ingredientMap.get(item.ingredientId);
                const planLine = purchasePlan?.lines.find(pl => pl.ingredientId === item.ingredientId);
                const currentAssignee = assignments[item.ingredientId] || 'Bản thân';

                return (
                  <div
                    key={item.ingredientId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.85rem 1rem',
                      background: isChecked ? '#f7fafc' : '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: isChecked ? 'none' : '0 1px 3px rgba(0,0,0,0.05)',
                      transition: 'all 0.15s ease-in-out',
                    }}
                  >
                    <input
                      type="checkbox"
                      id={`chk-${item.ingredientId}`}
                      checked={isChecked}
                      onChange={() => toggleShoppingCheck(item.ingredientId)}
                      style={{ width: '1.25rem', height: '1.25rem', marginRight: '1rem', cursor: 'pointer' }}
                    />
                    <label
                      htmlFor={`chk-${item.ingredientId}`}
                      style={{
                        flex: 1,
                        cursor: 'pointer',
                        textDecoration: isChecked ? 'line-through' : 'none',
                        color: isChecked ? '#a0aec0' : '#2d3748',
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                        {ing?.nameVi ?? item.ingredientId}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: isChecked ? '#a0aec0' : '#4a5568', marginTop: '0.15rem' }}>
                        {item.unknownStock ? (
                          <span style={{ color: '#d69e2e', fontWeight: 600 }}>⚠️ Kho chưa rõ số lượng tồn; hãy kiểm tra thực tế</span>
                        ) : (
                          <span>
                            Lượng thiếu hụt: <strong>{item.purchaseQuantity?.value} {item.purchaseQuantity?.unit}</strong>
                            {planLine && planLine.status === 'pack-rounded' && (
                              <span style={{ color: '#2b6cb0', marginLeft: '0.5rem', fontWeight: 600 }}>
                                (Đề xuất: mua {planLine.packCount} gói = {planLine.buyQuantity?.value} {planLine.buyQuantity?.unit})
                              </span>
                            )}
                          </span>
                        )}
                      </div>

                      {/* Mẹo chọn mua nguyên liệu tươi sạch */}
                      <div style={{ marginTop: '0.4rem' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            toggleTip(item.ingredientId);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#b7791f',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            padding: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          💡 {expandedTipIds.has(item.ingredientId) ? 'Ẩn mẹo chọn mua' : 'Mẹo chọn mua tươi ngon'}
                        </button>
                        {expandedTipIds.has(item.ingredientId) && (
                          <div
                            style={{
                              marginTop: '0.35rem',
                              padding: '0.5rem 0.75rem',
                              background: '#fefcbf',
                              border: '1px solid #f6e05e',
                              borderRadius: '6px',
                              fontSize: '0.82rem',
                              color: '#744210',
                            }}
                          >
                            <strong>Mẹo chọn:</strong> {getIngredientSelectionTip(item.ingredientId, ing?.nameVi)}
                          </div>
                        )}
                      </div>
                    </label>

                    {/* Phân công người phụ trách mua */}
                    <div style={{ marginLeft: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem' }}>
                        <label htmlFor={`assign-${item.ingredientId}`} style={{ color: '#718096', fontWeight: 500 }}>
                          Phụ trách:
                        </label>
                        <select
                          id={`assign-${item.ingredientId}`}
                          value={currentAssignee}
                          onChange={e => {
                            const val = e.target.value;
                            setAssignments(prev => ({
                              ...prev,
                              [item.ingredientId]: val,
                            }));
                          }}
                          style={{
                            padding: '0.2rem 0.4rem',
                            borderRadius: '4px',
                            border: '1px solid #cbd5e0',
                            fontSize: '0.78rem',
                            background: '#fff',
                          }}
                        >
                          {members.map(m => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}


              <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#718096', fontStyle: 'italic' }}>
                * Lưu ý: Việc đánh dấu đã mua chỉ lưu tạm trong phiên để theo dõi khi đi chợ, không tự động cộng vào kho tồn thực tế.
              </div>
            </div>
          )}
        </section>
      )}

      {/* Tab Content: Cooking Schedule */}
      {activeTab === 'cooking' && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>
              Lịch trình nấu nướng tuần tự (T09)
            </h2>
            {scheduleResult?.totalDurationMinutes !== null && scheduleResult?.totalDurationMinutes !== undefined && (
              <span style={{ fontSize: '0.85rem', color: '#2b6cb0', fontWeight: 600 }}>
                ⏱️ Tổng thời gian: {scheduleResult.totalDurationMinutes} phút
              </span>
            )}
          </div>

          {!scheduleResult || scheduleResult.status === 'INVALID' ? (
            <div style={{ padding: '2rem', background: '#fff5f5', borderRadius: '8px', border: '1px solid #feb2b2', color: '#c53030' }}>
              <p style={{ margin: 0, fontWeight: 600 }}>Không thể tạo lịch nấu do dữ liệu bước nấu không hợp lệ.</p>
              {scheduleResult?.errors.map((e, idx) => <p key={idx} style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>• {e}</p>)}
            </div>
          ) : scheduleResult.status === 'BLOCKED' ? (
            <div style={{ padding: '2rem', background: '#fffaf0', borderRadius: '8px', border: '1px solid #fbd38d', color: '#c05621' }}>
              <p style={{ margin: 0, fontWeight: 600 }}>Lịch nấu đang tạm hoãn (BLOCKED) do điều kiện an toàn:</p>
              {scheduleResult.errors.map((e, idx) => <p key={idx} style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>• {e}</p>)}
            </div>
          ) : !scheduleResult.timeline || scheduleResult.timeline.length === 0 ? (
            <div style={{ padding: '2rem', background: '#f7fafc', borderRadius: '8px', border: '1px dashed #cbd5e0', textAlign: 'center', color: '#718096' }}>
              <p style={{ margin: 0, fontWeight: 600 }}>Chưa có bước nấu nào.</p>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>Vui lòng chọn món trong thực đơn trước.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {scheduleResult.timeline.map((step, idx) => {
                const stepKey = `${step.selectionId}:${step.stepId}`;
                const isChecked = checkedStepKeys.has(stepKey);
                const r = recipeMap.get(step.recipeId);

                return (
                  <div
                    key={stepKey}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      padding: '0.85rem 1rem',
                      background: isChecked ? '#f7fafc' : '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: isChecked ? 'none' : '0 1px 3px rgba(0,0,0,0.05)',
                      transition: 'all 0.15s ease-in-out',
                    }}
                  >
                    <input
                      type="checkbox"
                      id={`step-${stepKey}`}
                      checked={isChecked}
                      onChange={() => toggleStepCheck(stepKey)}
                      style={{ width: '1.25rem', height: '1.25rem', marginTop: '0.2rem', marginRight: '1rem', cursor: 'pointer' }}
                    />
                    <label
                      htmlFor={`step-${stepKey}`}
                      style={{
                        flex: 1,
                        cursor: 'pointer',
                        textDecoration: isChecked ? 'line-through' : 'none',
                        color: isChecked ? '#a0aec0' : '#2d3748',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                          Bước {idx + 1}: {step.titleVi} ({r?.titleVi ?? step.recipeId})
                        </span>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.15rem 0.4rem',
                            borderRadius: '4px',
                            background: step.stage === 'prep' ? '#feebc8' : '#e2e8f0',
                            color: step.stage === 'prep' ? '#7b341e' : '#4a5568',
                            fontWeight: 600,
                          }}
                        >
                          {step.stage.toUpperCase()}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: isChecked ? '#a0aec0' : '#718096', marginTop: '0.25rem' }}>
                        ⏱️ Thời gian: {step.durationMinutes} phút ({step.activeMinutes}p chủ động
                        {step.passiveMinutes > 0 ? ` + ${step.passiveMinutes}p chờ` : ''})
                        {step.equipment.length > 0 && ` | Thiết bị: ${step.equipment.join(', ')}`}
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab Content: Personal Rating */}
      {activeTab === 'rating' && (
        <section>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.2rem', color: '#2d3748' }}>
              ⭐ Đánh giá cá nhân các món đã nấu
            </h2>
            <p style={{ margin: 0, color: '#718096', fontSize: '0.85rem' }}>
              Sau khi thưởng thức bữa ăn, bạn có thể lưu lại cảm nhận và kinh nghiệm nấu cho từng món trong thực đơn.
            </p>
          </div>

          {selections.length === 0 ? (
            <div style={{ padding: '2rem', background: '#f7fafc', borderRadius: '8px', border: '1px dashed #cbd5e0', textAlign: 'center', color: '#718096' }}>
              <p style={{ margin: 0, fontWeight: 600 }}>Thực đơn hiện tại đang rỗng.</p>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>Vui lòng chọn món trong thực đơn để bắt đầu đánh giá.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {selections.map((sel) => {
                const r = recipeMap.get(sel.recipeId);
                const title = r?.titleVi ?? sel.recipeId;
                return (
                  <RatingComponent
                    key={sel.selectionId}
                    recipeId={sel.recipeId}
                    recipeTitle={title}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};


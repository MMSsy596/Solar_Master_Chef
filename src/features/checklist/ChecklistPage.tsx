import React, { useState, useMemo } from 'react';
import type { AllocationResult, MenuSelection, Recipe, Ingredient } from '../../domain/types';
import type { PurchasePlan } from '../../domain/shopping';
import { scheduleCooking, type ScheduleOutput } from '../../domain/schedule';
import { RatingComponent } from '../rating/RatingComponent';
import { getIngredientSelectionTip } from '../../data/defaultCatalog';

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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>
              Danh sách nguyên liệu cần mua
            </h2>
            <span style={{ fontSize: '0.85rem', color: '#718096' }}>
              Đã mua: {checkedShoppingIds.size} / {shoppingItems.length} món
            </span>
          </div>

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
              {shoppingItems.map(item => {
                const isChecked = checkedShoppingIds.has(item.ingredientId);
                const ing = ingredientMap.get(item.ingredientId);
                const planLine = purchasePlan?.lines.find(pl => pl.ingredientId === item.ingredientId);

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


import React, { useState, useEffect, useId } from 'react';
import type {
  ContractBundle,
  InventoryLot,
  MenuSelection,
  AllocationResult,
  Unit,
} from '../domain/types';
import { allocateMenu } from '../domain/allocate';
import { scaleRecipe } from '../domain/scale';
import { aggregateShopping, type PurchasePlan } from '../domain/shopping';
import { createSessionRepository, type SessionDraft } from '../repositories/session';

export interface MenuPageProps {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  catalogRevision: string;
  initialLots?: InventoryLot[];
  initialSelections?: MenuSelection[];
  initialAsOfDate?: string;
  onNavigateToChecklist?: (allocation: AllocationResult, plan?: PurchasePlan) => void;
}

// Mint schema-compliant lowercase hyphenated ID
const mintId = (prefix: string): string => {
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `${prefix}-${randomPart}`;
};

export const MenuPage: React.FC<MenuPageProps> = ({
  catalog,
  catalogRevision,
  initialLots = [],
  initialSelections = [],
  initialAsOfDate = '',
  onNavigateToChecklist,
}) => {
  const dateInputId = useId();
  const repo = React.useMemo(() => createSessionRepository(), []);

  // Form State
  const [asOfDate, setAsOfDate] = useState<string>(initialAsOfDate);
  const [lots, setLots] = useState<InventoryLot[]>(initialLots);
  const [selections, setSelections] = useState<MenuSelection[]>(initialSelections);
  const [runtimeSnapshotId, setRuntimeSnapshotId] = useState<string>(() => mintId('snapshot'));

  // Concurrency & Storage state
  const [inputGeneration, setInputGeneration] = useState<number>(0);
  const [savedInputGeneration, setSavedInputGeneration] = useState<number | null>(null);
  const [storedRevision, setStoredRevision] = useState<number | null>(null);
  const [storageMessage, setStorageMessage] = useState<string>('');
  const [storageError, setStorageError] = useState<string>('');
  const [acknowledged, setAcknowledged] = useState<boolean>(false);

  // Allocation & Shopping
  const [allocation, setAllocation] = useState<AllocationResult | null>(null);
  const [allocationErrors, setAllocationErrors] = useState<string[]>([]);
  const [purchasePlan, setPurchasePlan] = useState<PurchasePlan | null>(null);

  // Q02 use-all-main modal/dialog confirmation
  const [q02Prompt, setQ02Prompt] = useState<{
    selectionId: string;
    recipeTitle: string;
    currentServings: number;
    proposedServings: number;
    mainIngredientName: string;
    totalAvailable: number;
    unit: string;
  } | null>(null);

  // Surplus suggestion target
  const [surplusTargetIngredientId, setSurplusTargetIngredientId] = useState<string | null>(null);


  // Track edits
  const touch = () => {
    setInputGeneration(g => g + 1);
    setAcknowledged(false);
  };

  // Re-run allocation whenever inputs change
  useEffect(() => {
    if (!asOfDate || selections.length === 0) {
      setAllocation(null);
      setAllocationErrors([]);
      setPurchasePlan(null);
      return;
    }

    const allocResult = allocateMenu({
      catalog,
      selections,
      inventorySnapshot: lots,
      snapshotId: runtimeSnapshotId,
      asOfDate,
    });

    if (!allocResult.ok) {
      setAllocation(null);
      setAllocationErrors(allocResult.errors);
      setPurchasePlan(null);
    } else {
      setAllocation(allocResult.value);
      setAllocationErrors([]);

      // Derived shopping plan
      const shopRes = aggregateShopping({
        allocation: allocResult.value,
        ingredients: catalog.ingredients,
        sources: catalog.sources,
        reviewedPacks: [],
        eligibleSelectionIds: selections.map(s => s.selectionId),
      });
      if (shopRes.ok) {
        setPurchasePlan(shopRes.value);
      } else {
        setPurchasePlan(null);
      }
    }
  }, [asOfDate, lots, selections, runtimeSnapshotId, catalog]);

  // Handle Session Storage Load
  const handleLoadSession = async () => {
    setStorageError('');
    const res = await repo.load(catalogRevision);
    if (!res.ok) {
      setStorageError(`Không thể nạp phiên: ${res.message} (${res.code})`);
      return;
    }
    if (!res.value.session) {
      setStorageMessage('Chưa có phiên lưu nào.');
      return;
    }
    const sess = res.value.session;
    setLots(sess.inventorySnapshot);
    setSelections(sess.selections);
    setStoredRevision(sess.revision);
    setRuntimeSnapshotId(mintId('snapshot'));
    setAsOfDate(''); // Date is reset per frozen v1 rules
    touch();
    setSavedInputGeneration(inputGeneration + 1);
    setStorageMessage(`Đã nạp phiên bản lưu số #${sess.revision}`);
  };

  // Handle Session Storage Save
  const handleSaveSession = async () => {
    setStorageError('');
    setStorageMessage('Đang lưu...');
    const draft: SessionDraft = {
      catalogRevision,
      selections,
      inventorySnapshot: lots,
    };
    const curGen = inputGeneration;
    const res = await repo.save(draft, { expectedRevision: storedRevision });
    if (!res.ok) {
      setStorageError(`Lỗi khi lưu phiên: ${res.message} (${res.code})`);
      setStorageMessage('');
      return;
    }
    setStoredRevision(res.value.revision);
    setSavedInputGeneration(curGen);
    setStorageMessage(`Đã lưu thành công bản #${res.value.revision} lúc ${new Date(res.value.savedAt).toLocaleTimeString()}`);
  };

  // Handle Session Export
  const handleExportJson = async () => {
    setStorageError('');
    const res = await repo.exportJson();
    if (!res.ok) {
      setStorageError(`Không thể xuất file: ${res.message} (${res.code})`);
      return;
    }
    const blob = new Blob([res.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar-master-chef-session-rev${storedRevision ?? 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStorageMessage('Đã xuất tệp sao lưu JSON.');
  };

  // Handle Session Import
  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setStorageError('');
    // First try with confirmReplace: false
    let res = await repo.importJson(text, { catalogRevision, confirmReplace: false, expectedRevision: storedRevision });
    if (!res.ok && res.code === 'CONFIRMATION_REQUIRED') {
      const confirmed = window.confirm('Dữ liệu phiên hiện tại sẽ bị thay thế bởi bản sao lưu. Bạn có muốn tiếp tục?');
      if (!confirmed) return;
      res = await repo.importJson(text, { catalogRevision, confirmReplace: true, expectedRevision: storedRevision });
    }
    if (!res.ok) {
      setStorageError(`Không thể nhập tệp: ${res.message} (${res.code})`);
      return;
    }
    setLots(res.value.inventorySnapshot);
    setSelections(res.value.selections);
    setStoredRevision(res.value.revision);
    setRuntimeSnapshotId(mintId('snapshot'));
    setAsOfDate('');
    touch();
    setSavedInputGeneration(inputGeneration + 1);
    setStorageMessage(`Đã khôi phục thành công phiên bản #${res.value.revision}`);
  };

  // Pantry Management
  const addLot = () => {
    if (catalog.ingredients.length === 0) return;
    const defaultIng = catalog.ingredients[0];
    const newLot: InventoryLot = {
      schemaVersion: 1,
      id: mintId('lot'),
      ingredientId: defaultIng.id,
      form: defaultIng.form,
      stock: { kind: 'known', quantity: { value: 500, unit: defaultIng.defaultUnit } },
      safetyStatus: 'safe',
    };
    setLots([...lots, newLot]);
    setRuntimeSnapshotId(mintId('snapshot'));
    touch();
  };

  const removeLot = (id: string) => {
    setLots(lots.filter(l => l.id !== id));
    setRuntimeSnapshotId(mintId('snapshot'));
    touch();
  };

  const updateLotStockKind = (id: string, kind: 'known' | 'unknown') => {
    setLots(lots.map(l => {
      if (l.id !== id) return l;
      if (kind === 'unknown') {
        return { ...l, stock: { kind: 'unknown' } };
      }
      const ing = catalog.ingredients.find(i => i.id === l.ingredientId);
      const defaultUnit = ing?.defaultUnit ?? 'g';
      return { ...l, stock: { kind: 'known', quantity: { value: 0, unit: defaultUnit } } };
    }));
    touch();
  };

  const updateLotQuantity = (id: string, val: number) => {
    setLots(lots.map(l => {
      if (l.id !== id || l.stock.kind !== 'known') return l;
      return { ...l, stock: { kind: 'known', quantity: { ...l.stock.quantity, value: val } } };
    }));
    touch();
  };

  const updateLotUnit = (id: string, unit: Unit) => {
    setLots(lots.map(l => {
      if (l.id !== id || l.stock.kind !== 'known') return l;
      return { ...l, stock: { kind: 'known', quantity: { ...l.stock.quantity, unit } } };
    }));
    touch();
  };

  const updateLotIngredient = (id: string, ingId: string) => {
    const ing = catalog.ingredients.find(i => i.id === ingId);
    if (!ing) return;
    setLots(lots.map(l => {
      if (l.id !== id) return l;
      const currentUnit = l.stock.kind === 'known' ? l.stock.quantity.unit : ing.defaultUnit;
      const validUnit = ing.allowedUnits.includes(currentUnit) ? currentUnit : ing.defaultUnit;
      return {
        ...l,
        ingredientId: ing.id,
        form: ing.form,
        stock: l.stock.kind === 'known'
          ? { kind: 'known', quantity: { value: l.stock.quantity.value, unit: validUnit } }
          : { kind: 'unknown' },
      };
    }));
    setRuntimeSnapshotId(mintId('snapshot'));
    touch();
  };

  const updateLotExpiry = (id: string, dateStr: string) => {
    setLots(lots.map(l => {
      if (l.id !== id) return l;
      return { ...l, expiryDate: dateStr || undefined };
    }));
    touch();
  };

  const updateLotSafety = (id: string, safetyStatus: 'safe' | 'unknown' | 'unsafe') => {
    setLots(lots.map(l => {
      if (l.id !== id) return l;
      return { ...l, safetyStatus };
    }));
    touch();
  };

  // Menu Selection Management
  const addSelection = (recipeId: string) => {
    const r = catalog.recipes.find(rc => rc.id === recipeId);
    if (!r) return;
    const newSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: mintId('sel'),
      recipeId: r.id,
      servings: r.baseServings,
    };
    setSelections([...selections, newSel]);
    touch();
  };

  const removeSelection = (selectionId: string) => {
    setSelections(selections.filter(s => s.selectionId !== selectionId));
    touch();
  };

  const updateServings = (selectionId: string, servings: number) => {
    setSelections(selections.map(s => {
      if (s.selectionId !== selectionId) return s;
      return { ...s, servings };
    }));
    touch();
  };

  // Q02: Use all main ingredient feature
  const promptUseAllMain = (selection: MenuSelection) => {
    const r = catalog.recipes.find(rc => rc.id === selection.recipeId);
    if (!r) return;
    const mainIng = r.ingredients.find(i => i.role === 'main');
    if (!mainIng) return;

    // Calculate total available safe known stock of this ingredient
    const totalAvailable = lots
      .filter(l => l.ingredientId === mainIng.ingredientId && l.safetyStatus === 'safe' && l.stock.kind === 'known' &&
        (l.expiryDate === undefined || (asOfDate ? l.expiryDate >= asOfDate : true)))
      .reduce((sum, l) => sum + (l.stock.kind === 'known' ? l.stock.quantity.value : 0), 0);

    if (totalAvailable <= 0) {
      alert('Kho không có sẵn lượng tồn đã biết của nguyên liệu chính để dùng hết!');
      return;
    }

    const ingObj = catalog.ingredients.find(i => i.id === mainIng.ingredientId);
    const scaled = scaleRecipe(r, {
      ingredientOverride: {
        ingredientId: mainIng.ingredientId,
        quantity: { value: totalAvailable, unit: mainIng.quantity.unit },
      },
    });

    if (!scaled.ok) {
      alert(`Không thể tự động tính toán suất ăn: ${scaled.errors.join('; ')}`);
      return;
    }

    const impliedServings = scaled.value.servings;
    setQ02Prompt({
      selectionId: selection.selectionId,
      recipeTitle: r.titleVi,
      currentServings: selection.servings,
      proposedServings: impliedServings,
      mainIngredientName: ingObj?.nameVi ?? mainIng.ingredientId,
      totalAvailable,
      unit: mainIng.quantity.unit,
    });
  };

  const confirmQ02 = () => {
    if (!q02Prompt) return;
    updateServings(q02Prompt.selectionId, q02Prompt.proposedServings);
    setQ02Prompt(null);
  };

  const isDirty = savedInputGeneration !== inputGeneration;

  return (
    <div className="menu-page" style={{ maxWidth: '100%', padding: '1rem' }}>
      {/* Header bar */}
      <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', color: '#1a202c' }}>📋 Thực đơn & Kho nguyên liệu</h1>
          <p style={{ margin: '0.25rem 0 0', color: '#4a5568', fontSize: '0.9rem' }}>
            Quản lý nguyên liệu có sẵn, chọn món, phân bổ kho bất biến và lập danh sách cần mua.
          </p>
        </div>

        {/* Date Selector & Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <label htmlFor={dateInputId} style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4a5568' }}>
              Ngày nấu (asOfDate):
            </label>
            <input
              id={dateInputId}
              type="date"
              value={asOfDate}
              onChange={e => { setAsOfDate(e.target.value); touch(); }}
              style={{ padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '0.9rem' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span
              style={{
                padding: '0.25rem 0.75rem',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 600,
                backgroundColor: isDirty ? '#feebc8' : '#c6f6d5',
                color: isDirty ? '#7b341e' : '#22543d',
              }}
            >
              {isDirty ? 'Chưa lưu phiên' : (storedRevision ? `Đã lưu (bản #${storedRevision})` : 'Chưa lưu')}
            </span>
            {acknowledged && (
              <span style={{ fontSize: '0.75rem', color: '#2b6cb0', marginTop: '0.2rem' }}>
                ✓ Đã xác nhận bản nháp
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Storage feedback banners */}
      {storageMessage && (
        <div style={{ padding: '0.6rem 1rem', background: '#ebf8ff', color: '#2b6cb0', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
          ℹ️ {storageMessage}
        </div>
      )}
      {storageError && (
        <div style={{ padding: '0.6rem 1rem', background: '#fff5f5', color: '#c53030', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
          ⚠️ {storageError}
        </div>
      )}

      {/* Main Grid: Left = Inputs (Pantry + Menu), Right = Outputs (Allocation + Shopping) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>

        {/* Column 1: Pantry & Menu Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Section: Pantry */}
          <section style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>🥫 Kho nguyên liệu có sẵn</h2>
              <button
                type="button"
                onClick={addLot}
                style={{ padding: '0.4rem 0.8rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
              >
                + Thêm lô kho
              </button>
            </div>

            {lots.length === 0 ? (
              <p style={{ color: '#718096', fontSize: '0.9rem', fontStyle: 'italic' }}>
                Kho đang trống. Nhấn "+ Thêm lô kho" để khai báo nguyên liệu có sẵn.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {lots.map(l => {
                  const ing = catalog.ingredients.find(i => i.id === l.ingredientId);
                  return (
                    <div key={l.id} style={{ padding: '0.75rem', background: '#f7fafc', borderRadius: '6px', border: '1px solid #edf2f7', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <select
                          value={l.ingredientId}
                          onChange={e => updateLotIngredient(l.id, e.target.value)}
                          style={{ fontWeight: 600, padding: '0.2rem', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                        >
                          {catalog.ingredients.map(i => (
                            <option key={i.id} value={i.id}>{i.nameVi} ({i.form})</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => removeLot(l.id)}
                          style={{ background: 'transparent', border: 'none', color: '#e53e3e', cursor: 'pointer', fontWeight: 'bold' }}
                          title="Xóa lô này"
                        >
                          ✕
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <input
                            type="radio"
                            name={`stock-${l.id}`}
                            checked={l.stock.kind === 'known'}
                            onChange={() => updateLotStockKind(l.id, 'known')}
                          />
                          Biết lượng:
                        </label>
                        {l.stock.kind === 'known' && (
                          <>
                            <input
                              type="number"
                              min="0"
                              value={l.stock.quantity.value}
                              onChange={e => updateLotQuantity(l.id, parseFloat(e.target.value) || 0)}
                              style={{ width: '70px', padding: '0.2rem', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                            />
                            <select
                              value={l.stock.quantity.unit}
                              onChange={e => updateLotUnit(l.id, e.target.value as Unit)}
                              style={{ padding: '0.2rem', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                            >
                              {(ing?.allowedUnits ?? ['g']).map(u => (
                                <option key={u} value={u}>{u}</option>
                              ))}
                            </select>
                          </>
                        )}

                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <input
                            type="radio"
                            name={`stock-${l.id}`}
                            checked={l.stock.kind === 'unknown'}
                            onChange={() => updateLotStockKind(l.id, 'unknown')}
                          />
                          Chưa rõ lượng
                        </label>
                      </div>

                      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        <div>
                          <span style={{ color: '#718096' }}>Hạn dùng: </span>
                          <input
                            type="date"
                            value={l.expiryDate ?? ''}
                            onChange={e => updateLotExpiry(l.id, e.target.value)}
                            style={{ padding: '0.2rem', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '0.8rem' }}
                          />
                        </div>

                        <div>
                          <span style={{ color: '#718096' }}>An toàn: </span>
                          <select
                            value={l.safetyStatus}
                            onChange={e => updateLotSafety(l.id, e.target.value as 'safe' | 'unknown' | 'unsafe')}
                            style={{ padding: '0.2rem', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '0.8rem' }}
                          >
                            <option value="safe">An toàn</option>
                            <option value="unknown">Chưa rõ</option>
                            <option value="unsafe">Không an toàn</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section: Menu Selections */}
          <section style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>🍽️ Món ăn trong thực đơn</h2>
              {catalog.recipes.length > 0 && (
                <select
                  onChange={e => {
                    if (e.target.value) {
                      addSelection(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  defaultValue=""
                  style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #3182ce', color: '#3182ce', fontWeight: 600, fontSize: '0.85rem' }}
                >
                  <option value="" disabled>+ Chọn món thêm...</option>
                  {catalog.recipes.map(r => (
                    <option key={r.id} value={r.id}>{r.titleVi} ({r.baseServings} suất)</option>
                  ))}
                </select>
              )}
            </div>

            {selections.length === 0 ? (
              <p style={{ color: '#718096', fontSize: '0.9rem', fontStyle: 'italic' }}>
                Chưa chọn món nào. Vui lòng chọn món để tính toán phân bổ kho.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {selections.map(sel => {
                  const r = catalog.recipes.find(rc => rc.id === sel.recipeId);
                  return (
                    <div key={sel.selectionId} style={{ padding: '0.75rem', background: '#f7fafc', borderRadius: '6px', border: '1px solid #edf2f7', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, color: '#2b6cb0' }}>{r?.titleVi ?? sel.recipeId}</span>
                        <button
                          type="button"
                          onClick={() => removeSelection(sel.selectionId)}
                          style={{ background: 'transparent', border: 'none', color: '#e53e3e', cursor: 'pointer', fontWeight: 'bold' }}
                          title="Bỏ món này"
                        >
                          ✕
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          Số suất ăn:
                          <input
                            type="number"
                            min={r?.minServings ?? 1}
                            max={r?.maxServings ?? 20}
                            value={sel.servings}
                            onChange={e => updateServings(sel.selectionId, parseInt(e.target.value, 10) || 1)}
                            style={{ width: '60px', padding: '0.2rem', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                          />
                        </label>

                        {/* Q02 Button */}
                        <button
                          type="button"
                          onClick={() => promptUseAllMain(sel)}
                          style={{
                            padding: '0.2rem 0.5rem',
                            fontSize: '0.75rem',
                            background: '#edf2f7',
                            border: '1px solid #cbd5e0',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          ⚖️ Dùng hết nguyên liệu chính
                        </button>
                      </div>

                      {/* Gợi ý thông minh: Tồn nhiều hơn nhu cầu hoặc thiếu so với nhu cầu */}
                      {(() => {
                        const mainIng = r?.ingredients.find(i => i.role === 'main');
                        if (!mainIng) return null;
                        const ingObj = catalog.ingredients.find(i => i.id === mainIng.ingredientId);
                        const mainIngName = ingObj?.nameVi ?? mainIng.ingredientId;

                        const totalMainAvailable = lots
                          .filter(l => l.ingredientId === mainIng.ingredientId && l.safetyStatus === 'safe' && l.stock.kind === 'known' &&
                            (l.expiryDate === undefined || (asOfDate ? l.expiryDate >= asOfDate : true)))
                          .reduce((sum, l) => sum + (l.stock.kind === 'known' ? l.stock.quantity.value : 0), 0);

                        if (totalMainAvailable <= 0) return null;
                        const neededMain = r ? (mainIng.quantity.value / r.baseServings) * sel.servings : 0;

                        if (totalMainAvailable > neededMain) {
                          const surplus = totalMainAvailable - neededMain;
                          const isShowingSurplus = surplusTargetIngredientId === mainIng.ingredientId;
                          return (
                            <div style={{ marginTop: '0.5rem', padding: '0.4rem 0.6rem', background: '#ebf8ff', border: '1px solid #bee3f8', borderRadius: '4px', fontSize: '0.75rem', color: '#2b6cb0' }}>
                              <span>💡 Kho có {totalMainAvailable} {mainIng.quantity.unit} {mainIngName} (dư {surplus} {mainIng.quantity.unit}):</span>
                              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => promptUseAllMain(sel)}
                                  style={{ padding: '0.15rem 0.45rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                                >
                                  Nấu trọn {totalMainAvailable} {mainIng.quantity.unit}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSurplusTargetIngredientId(prev => prev === mainIng.ingredientId ? null : mainIng.ingredientId)}
                                  style={{ padding: '0.15rem 0.45rem', background: '#e2e8f0', color: '#2d3748', border: '1px solid #cbd5e0', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                                >
                                  {isShowingSurplus ? 'Ẩn gợi ý món khác' : `Gợi ý món khác từ ${mainIngName}`}
                                </button>
                              </div>

                              {/* Danh sách món khác tận dụng phần dư */}
                              {isShowingSurplus && (
                                <div style={{ width: '100%', marginTop: '0.4rem', padding: '0.5rem', background: '#fff', border: '1px solid #bee3f8', borderRadius: '4px' }}>
                                  <div style={{ fontWeight: 600, color: '#2b6cb0', marginBottom: '0.3rem', fontSize: '0.8rem' }}>
                                    🍲 Món khác có thể nấu thêm từ {mainIngName}:
                                  </div>
                                  {(() => {
                                    const otherRecipes = catalog.recipes.filter(
                                      other => other.id !== sel.recipeId &&
                                               other.ingredients.some(ing => ing.ingredientId === mainIng.ingredientId)
                                    );
                                    if (otherRecipes.length === 0) {
                                      return <span style={{ color: '#718096', fontStyle: 'italic', fontSize: '0.75rem' }}>Chưa có món khác trong danh mục dùng nguyên liệu này.</span>;
                                    }
                                    return (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                        {otherRecipes.map(otherR => (
                                          <div key={otherR.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f7fafc', padding: '0.3rem 0.5rem', borderRadius: '3px' }}>
                                            <span style={{ fontWeight: 500, fontSize: '0.8rem' }}>{otherR.titleVi}</span>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                addSelection(otherR.id);
                                                setSurplusTargetIngredientId(null);
                                              }}
                                              style={{ padding: '0.15rem 0.4rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                                            >
                                              + Thêm vào thực đơn
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}
                            </div>
                          );
                        } else if (totalMainAvailable < neededMain) {

                          const shortage = neededMain - totalMainAvailable;
                          return (
                            <div style={{ marginTop: '0.5rem', padding: '0.4rem 0.6rem', background: '#fffaf0', border: '1px solid #feebc8', borderRadius: '4px', fontSize: '0.75rem', color: '#c05621' }}>
                              <span>⚠️ Kho chỉ có {totalMainAvailable} {mainIng.quantity.unit} (thiếu {shortage} {mainIng.quantity.unit} {mainIngName}):</span>
                              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => promptUseAllMain(sel)}
                                  style={{ padding: '0.15rem 0.45rem', background: '#dd6b20', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                                >
                                  Làm ít lại vừa vặn lượng tồn
                                </button>
                                <span style={{ color: '#718096' }}>(hoặc mua thêm {shortage} {mainIng.quantity.unit})</span>
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div style={{ marginTop: '0.5rem', padding: '0.3rem 0.5rem', background: '#f0fff4', border: '1px solid #c6f6d5', borderRadius: '4px', fontSize: '0.75rem', color: '#22543d' }}>
                              ✅ Vừa vặn lượng tồn kho ({totalMainAvailable} {mainIng.quantity.unit})
                            </div>
                          );
                        }
                      })()}
                    </div>
                  );
                })}

              </div>
            )}
          </section>
        </div>

        {/* Column 2: Allocation & Shopping Outputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Section: Allocation Preview */}
          <section style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.2rem', color: '#2d3748' }}>
              📊 Phân bổ kho (T06 Allocation)
            </h2>

            {!asOfDate ? (
              <p style={{ color: '#d69e2e', fontSize: '0.9rem' }}>
                ⚠️ Vui lòng chọn <strong>Ngày nấu (asOfDate)</strong> ở phía trên để kích hoạt tính toán phân bổ.
              </p>
            ) : allocationErrors.length > 0 ? (
              <div style={{ padding: '0.75rem', background: '#fff5f5', color: '#c53030', borderRadius: '6px', fontSize: '0.85rem' }}>
                <p style={{ margin: '0 0 0.5rem 0', fontWeight: 600 }}>Không thể phân bổ kho do các lỗi:</p>
                <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                  {allocationErrors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            ) : !allocation ? (
              <p style={{ color: '#718096', fontSize: '0.9rem', fontStyle: 'italic' }}>
                Chưa có dữ liệu phân bổ. Hãy chọn món ăn.
              </p>
            ) : (
              <div>
                {allocation.warnings.length > 0 && (
                  <div style={{ padding: '0.5rem 0.75rem', background: '#fffaf0', color: '#dd6b20', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.8rem' }}>
                    {allocation.warnings.map((w, idx) => <div key={idx}>⚠️ {w}</div>)}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {allocation.perDish.map(dish => {
                    const r = catalog.recipes.find(rc => rc.id === selections.find(s => s.selectionId === dish.selectionId)?.recipeId);
                    return (
                      <details key={dish.selectionId} open style={{ background: '#f7fafc', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #edf2f7', fontSize: '0.85rem' }}>
                        <summary style={{ fontWeight: 600, color: '#2d3748', cursor: 'pointer' }}>
                          {r?.titleVi ?? dish.selectionId} ({dish.lines.length} nguyên liệu)
                        </summary>
                        <div style={{ marginTop: '0.5rem' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid #cbd5e0', textAlign: 'left', color: '#718096' }}>
                                <th style={{ padding: '0.25rem 0' }}>Nguyên liệu</th>
                                <th>Cần</th>
                                <th>Kho cấp</th>
                                <th>Thiếu</th>
                              </tr>
                            </thead>
                            <tbody>
                              {dish.lines.map(line => {
                                const ing = catalog.ingredients.find(i => i.id === line.ingredientId);
                                return (
                                  <tr key={line.ingredientId} style={{ borderBottom: '1px solid #edf2f7' }}>
                                    <td style={{ padding: '0.35rem 0' }}>{ing?.nameVi ?? line.ingredientId}</td>
                                    <td>{line.requiredTotal.value} {line.requiredTotal.unit}</td>
                                    <td style={{ color: '#2f855a' }}>{line.assignedFromStock.value} {line.assignedFromStock.unit}</td>
                                    <td style={{ color: line.shortage.value > 0 ? '#e53e3e' : '#718096', fontWeight: line.shortage.value > 0 ? 600 : 400 }}>
                                      {line.shortage.value} {line.shortage.unit}
                                      {line.unknownStock && ' (kho chưa rõ)'}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </details>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Section: Global Shopping List */}
          <section style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#2d3748' }}>
                🛒 Tổng hợp mua sắm (T08 Shopping)
              </h2>
              {allocation && onNavigateToChecklist && (
                <button
                  type="button"
                  onClick={() => onNavigateToChecklist(allocation, purchasePlan ?? undefined)}
                  style={{
                    padding: '0.35rem 0.75rem',
                    background: '#38a169',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  Xem Checklist Mua & Nấu ➔
                </button>
              )}
            </div>

            {!allocation ? (
              <p style={{ color: '#718096', fontSize: '0.9rem', fontStyle: 'italic' }}>
                Danh sách mua sắm sẽ tự động tổng hợp khi phân bổ kho thành công.
              </p>
            ) : allocation.shopping.lines.length === 0 ? (
              <p style={{ color: '#38a169', fontSize: '0.9rem' }}>
                ✓ Kho có đủ toàn bộ nguyên liệu cho thực đơn này! Không cần mua thêm.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #cbd5e0', textAlign: 'left', color: '#4a5568' }}>
                      <th style={{ padding: '0.4rem 0' }}>Nguyên liệu</th>
                      <th>Tổng cần</th>
                      <th>Đã có</th>
                      <th>Cần mua (v1)</th>
                      <th>Đóng gói (T08)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocation.shopping.lines.map(line => {
                      const ing = catalog.ingredients.find(i => i.id === line.ingredientId);
                      const planLine = purchasePlan?.lines.find(pl => pl.ingredientId === line.ingredientId);
                      return (
                        <tr key={line.ingredientId} style={{ borderBottom: '1px solid #edf2f7' }}>
                          <td style={{ padding: '0.4rem 0', fontWeight: 600 }}>{ing?.nameVi ?? line.ingredientId}</td>
                          <td>{line.requiredTotal.value} {line.requiredTotal.unit}</td>
                          <td style={{ color: '#2f855a' }}>{line.assignedFromStock.value} {line.assignedFromStock.unit}</td>
                          <td style={{ color: '#e53e3e', fontWeight: 600 }}>
                            {line.unknownStock ? (
                              <span style={{ color: '#d69e2e' }}>Chưa rõ (cần kiểm lại kho)</span>
                            ) : (
                              `${line.purchaseQuantity?.value ?? 0} ${line.purchaseQuantity?.unit ?? line.requiredTotal.unit}`
                            )}
                          </td>
                          <td>
                            {planLine && planLine.status === 'pack-rounded' ? (
                              <span style={{ color: '#2b6cb0', fontWeight: 600 }}>
                                {planLine.packCount} gói ({planLine.buyQuantity?.value} {planLine.buyQuantity?.unit})
                              </span>
                            ) : (
                              <span style={{ color: '#718096', fontSize: '0.8rem' }}>Theo lượng cân</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Footer Controls / Storage Actions */}
      <footer style={{ background: '#edf2f7', padding: '1rem', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setAcknowledged(true)}
            disabled={!allocation}
            style={{
              padding: '0.5rem 1rem',
              background: allocation ? '#4a5568' : '#cbd5e0',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: allocation ? 'pointer' : 'not-allowed',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            ✓ Xác nhận bản nháp
          </button>

          <button
            type="button"
            onClick={handleSaveSession}
            style={{
              padding: '0.5rem 1rem',
              background: '#3182ce',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            💾 Lưu phiên (IndexedDB)
          </button>

          <button
            type="button"
            onClick={handleLoadSession}
            style={{
              padding: '0.5rem 1rem',
              background: '#ffffff',
              color: '#2b6cb0',
              border: '1px solid #cbd5e0',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            📂 Nạp phiên đã lưu
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={handleExportJson}
            style={{
              padding: '0.5rem 0.8rem',
              background: '#ffffff',
              color: '#4a5568',
              border: '1px solid #cbd5e0',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            ⬇️ Xuất JSON
          </button>

          <label
            style={{
              padding: '0.5rem 0.8rem',
              background: '#ffffff',
              color: '#4a5568',
              border: '1px solid #cbd5e0',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            ⬆️ Nhập JSON
            <input type="file" accept=".json" onChange={handleImportJson} style={{ display: 'none' }} />
          </label>
        </div>
      </footer>

      {/* Q02 Confirmation Modal */}
      {q02Prompt && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', maxWidth: '400px', width: '100%', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 0.75rem 0', color: '#2b6cb0' }}>⚖️ Tự động dùng hết nguyên liệu chính</h3>
            <p style={{ fontSize: '0.9rem', color: '#4a5568', lineHeight: 1.5 }}>
              Món <strong>{q02Prompt.recipeTitle}</strong> có nguyên liệu chính là <strong>{q02Prompt.mainIngredientName}</strong> (kho có sẵn <strong>{q02Prompt.totalAvailable} {q02Prompt.unit}</strong>).
            </p>
            <p style={{ fontSize: '0.9rem', color: '#4a5568', lineHeight: 1.5 }}>
              Hệ thống đề xuất điều chỉnh số suất ăn từ <strong>{q02Prompt.currentServings}</strong> lên <strong>{q02Prompt.proposedServings}</strong> để tận dụng hết lượng tồn kho này.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={() => setQ02Prompt(null)}
                style={{ padding: '0.4rem 0.8rem', background: '#edf2f7', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer' }}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={confirmQ02}
                style={{ padding: '0.4rem 0.8rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
              >
                Đồng ý điều chỉnh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

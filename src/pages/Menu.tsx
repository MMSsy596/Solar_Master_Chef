import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, AlertCircle, PlusCircle, CheckCircle2, Save, Upload, Download, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import React, { useState, useEffect, useId } from 'react';
import type {
  ContractBundle,
  InventoryLot,
  MenuSelection,
  AllocationResult,
  Unit,
  Quantity,
} from '../domain/types';
import { allocateMenu } from '../domain/allocate';
import { scaleRecipe } from '../domain/scale';
import { getEligibleRecipes } from '../domain/recipeEligibility';
import { convertQuantity, addQuantities } from '../domain/units';
import { aggregateShopping, type PurchasePlan } from '../domain/shopping';
import { IngredientIcon } from '../features/common/IngredientIcon';

export interface MenuPageProps {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  catalogRevision: string;
  lots: InventoryLot[];
  setLots: React.Dispatch<React.SetStateAction<InventoryLot[]>>;
  selections: MenuSelection[];
  setSelections: React.Dispatch<React.SetStateAction<MenuSelection[]>>;
  asOfDate: string;
  setAsOfDate: React.Dispatch<React.SetStateAction<string>>;
  needsReevaluation?: boolean;
  onResolveReevaluation?: () => void;
  onNavigateToChecklist?: (allocation: AllocationResult, plan?: PurchasePlan) => void;
  onSaveSession?: () => Promise<{ ok: boolean; code?: string; message?: string } | void> | void;
  onExportSession?: () => void;
  onImportSession?: (text: string) => Promise<{ ok: boolean; message?: string } | void> | void;
  storageMessage?: string;
  storageError?: string;
}

// Mint schema-compliant lowercase hyphenated ID
const mintId = (prefix: string): string => {
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `${prefix}-${randomPart}`;
};

export const MenuPage: React.FC<MenuPageProps> = ({
  catalog,
  lots,
  setLots,
  selections,
  setSelections,
  asOfDate,
  setAsOfDate,
  needsReevaluation = false,
  onResolveReevaluation,
  onNavigateToChecklist,
  onSaveSession,
  onExportSession,
  onImportSession,
  storageMessage = '',
  storageError = '',
}) => {
  const dateInputId = useId();
  
  const eligibleRecipes = React.useMemo(() => getEligibleRecipes(catalog.recipes), [catalog]);

  // Form State handled by props
  const [runtimeSnapshotId, setRuntimeSnapshotId] = useState<string>(() => mintId('snapshot'));

  // Concurrency state
  const [inputGeneration, setInputGeneration] = useState<number>(0);
  const [savedInputGeneration, setSavedInputGeneration] = useState<number | null>(null);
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



  // Handle Session Storage Save
  const handleSaveSession = async () => {
    if (needsReevaluation) return;
    if (!onSaveSession) return;
    const res = await onSaveSession();
    if (!res || res.ok) {
      setSavedInputGeneration(inputGeneration);
    }
  };

  // Handle Session Export
  const handleExportJson = () => {
    if (onExportSession) onExportSession();
  };

  // Handle Session Import
  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (!onImportSession) return;
    const res = await onImportSession(text);
    if (!res || res.ok) {
      setRuntimeSnapshotId(mintId('snapshot'));
      touch();
      setSavedInputGeneration(inputGeneration + 1);
    }
    e.target.value = '';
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
    const r = eligibleRecipes.find(rc => rc.id === recipeId);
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

  const [servingsErrors, setServingsErrors] = useState<Record<string, string>>({});

  const updateServings = (selectionId: string, rawServings: number) => {
    const sel = selections.find(s => s.selectionId === selectionId);
    const r = sel ? eligibleRecipes.find(rc => rc.id === sel.recipeId) : null;
    if (r) {
      if (!Number.isInteger(rawServings) || rawServings < r.minServings || rawServings > r.maxServings) {
        setServingsErrors(prev => ({
          ...prev,
          [selectionId]: `Số suất phải từ ${r.minServings} đến ${r.maxServings}`,
        }));
        return;
      }
    }
    setServingsErrors(prev => {
      const next = { ...prev };
      delete next[selectionId];
      return next;
    });
    setSelections(selections.map(s => {
      if (s.selectionId !== selectionId) return s;
      if (s.servings === rawServings) return s;
      return { ...s, servings: rawServings, overrides: undefined };
    }));
    touch();
  };

  const updateReviewOverride = (selectionId: string, ingredientId: string, rawVal: number, unit: Unit) => {
    if (!Number.isFinite(rawVal) || rawVal <= 0) return;
    setSelections(selections.map(s => {
      if (s.selectionId !== selectionId) return s;
      return {
        ...s,
        overrides: {
          ...(s.overrides ?? {}),
          [ingredientId]: { value: rawVal, unit },
        },
      };
    }));
    touch();
  };

  const confirmReviewQuantities = (selectionId: string) => {
    const sel = selections.find(s => s.selectionId === selectionId);
    const r = sel ? eligibleRecipes.find(rc => rc.id === sel.recipeId) : null;
    if (!sel || !r) return;
    const nextOverrides: Record<string, Quantity> = { ...(sel.overrides ?? {}) };
    for (const line of r.ingredients) {
      if (line.scaling === 'review') {
        const existing = nextOverrides[line.ingredientId];
        if (!existing || !Number.isFinite(existing.value) || existing.value <= 0) {
          nextOverrides[line.ingredientId] = {
            value: line.quantity.value,
            unit: line.quantity.unit,
          };
        }
      }
    }
    setSelections(selections.map(s => (
      s.selectionId === selectionId ? { ...s, overrides: nextOverrides } : s
    )));
    touch();
  };

  // Q02: Use all main ingredient feature
  const promptUseAllMain = (selection: MenuSelection) => {
    const r = eligibleRecipes.find(rc => rc.id === selection.recipeId);
    if (!r) return;
    const mainIng = r.ingredients.find(i => i.role === 'main');
    if (!mainIng) return;

    const totalQuantityObj = lots
      .filter(l => l.ingredientId === mainIng.ingredientId && l.safetyStatus === 'safe' && l.stock.kind === 'known' &&
        (l.expiryDate === undefined || (asOfDate ? l.expiryDate >= asOfDate : true)))
      .reduce<Quantity | null>((acc, l) => {
        if (l.stock.kind !== 'known') return acc;
        try {
          const converted = convertQuantity(l.stock.quantity, mainIng.quantity.unit);
          return acc ? addQuantities(acc, converted) : converted;
        } catch {
          return acc;
        }
      }, null);
      
    const totalAvailable = totalQuantityObj ? totalQuantityObj.value : 0;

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
    <div className="flex flex-col gap-6 w-full p-4 md:p-6 pb-24 mx-auto max-w-[1600px] animate-in fade-in duration-500">
      {/* Header bar */}
      <header className="flex flex-wrap items-start md:items-center justify-between gap-4 bg-card rounded-2xl p-5 shadow-sm border border-border">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight flex items-center gap-2">
            📋 Thực đơn & Kho nguyên liệu
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Quản lý nguyên liệu có sẵn, chọn món, phân bổ kho bất biến và lập danh sách cần mua.
          </p>
        </div>

        {/* Date Selector & Status Badge */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 bg-muted/50 p-2 rounded-xl border border-border/50">
            <label htmlFor={dateInputId} className="text-sm font-semibold text-foreground whitespace-nowrap">
              Ngày nấu:
            </label>
            <input
              id={dateInputId}
              type="date"
              value={asOfDate}
              onChange={e => { setAsOfDate(e.target.value); touch(); }}
              className="form-control text-sm py-1.5"
            />
          </div>

          <div className="flex flex-col items-end">
            <span
              className={cn(
                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                isDirty ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
              )}
            >
              {isDirty ? 'Chưa lưu phiên' : 'Đã lưu'}
            </span>
            {acknowledged && (
              <span className="text-xs text-primary mt-1 font-medium flex items-center gap-1">
                <CheckCircle2 size={12} /> Đã xác nhận
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Storage feedback banners */}
      <AnimatePresence>
        {storageMessage && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-blue-50 text-blue-700 rounded-xl text-sm border border-blue-100 flex items-center gap-2">
            <CheckCircle2 size={16} /> {storageMessage}
          </motion.div>
        )}
        {storageError && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100 flex items-center gap-2">
            <AlertCircle size={16} /> {storageError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

        {/* Column 1: Pantry & Menu Inputs */}
        <div className="flex flex-col gap-6">

          {/* Section: Pantry */}
          <section className="bg-card rounded-2xl p-5 shadow-sm border border-border">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                🥫 Kho nguyên liệu có sẵn
              </h2>
              <button
                type="button"
                onClick={addLot}
                className="btn btn-primary text-sm py-1.5 px-3 flex items-center gap-1"
              >
                <PlusCircle size={16} /> Thêm lô
              </button>
            </div>

            {lots.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
                <p className="text-sm">Kho đang trống. Nhấn "Thêm lô kho" để bắt đầu.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {lots.map(l => {
                    const ing = catalog.ingredients.find(i => i.id === l.ingredientId);
                    return (
                      <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} key={l.id} className="p-4 bg-background rounded-xl border border-border shadow-sm group hover:border-primary/30 transition-colors">
                        <div className="flex justify-between items-center mb-3 gap-2">
                          <IngredientIcon
                            ingredientId={l.ingredientId}
                            category={ing?.category}
                            size="list"
                          />
                          <select
                            value={l.ingredientId}
                            onChange={e => updateLotIngredient(l.id, e.target.value)}
                            className="form-control text-sm font-medium flex-1"
                          >
                            {catalog.ingredients.map(i => (
                              <option key={i.id} value={i.id}>{i.nameVi} ({i.form})</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => removeLot(l.id)}
                            className="text-muted-foreground hover:text-red-500 transition-colors p-1"
                            title="Xóa lô này"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 mb-3 bg-muted/40 p-2.5 rounded-lg border border-border/50">
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" className="w-4 h-4 text-primary focus:ring-primary border-gray-300" name={`stock-${l.id}`}
                              checked={l.stock.kind === 'known'}
                              onChange={() => updateLotStockKind(l.id, 'known')}
                            />
                            Biết lượng
                          </label>
                          {l.stock.kind === 'known' && (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                value={l.stock.quantity.value}
                                onChange={e => updateLotQuantity(l.id, parseFloat(e.target.value) || 0)}
                                className="form-control w-24 text-sm py-1"
                              />
                              <select
                                value={l.stock.quantity.unit}
                                onChange={e => updateLotUnit(l.id, e.target.value as Unit)}
                                className="form-control text-sm py-1"
                              >
                                {(ing?.allowedUnits ?? ['g']).map(u => (
                                  <option key={u} value={u}>{u}</option>
                                ))}
                              </select>
                            </div>
                          )}

                          <label className="flex items-center gap-2 text-sm cursor-pointer ml-2">
                            <input type="radio" className="w-4 h-4 text-primary focus:ring-primary border-gray-300" name={`stock-${l.id}`}
                              checked={l.stock.kind === 'unknown'}
                              onChange={() => updateLotStockKind(l.id, 'unknown')}
                            />
                            Chưa rõ lượng
                          </label>
                        </div>

                        <div className="flex gap-4 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground font-medium">Hạn dùng:</span>
                            <input
                              type="date"
                              value={l.expiryDate ?? ''}
                              onChange={e => updateLotExpiry(l.id, e.target.value)}
                              className="form-control text-sm py-1"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground font-medium">An toàn:</span>
                            <select
                              value={l.safetyStatus}
                              onChange={e => updateLotSafety(l.id, e.target.value as 'safe' | 'unknown' | 'unsafe')}
                              className={cn("form-control text-sm py-1 font-medium", 
                                l.safetyStatus === 'safe' ? "text-emerald-600" : 
                                l.safetyStatus === 'unsafe' ? "text-red-600" : "text-amber-600"
                              )}
                            >
                              <option value="safe">An toàn</option>
                              <option value="unknown">Chưa rõ</option>
                              <option value="unsafe">Không an toàn</option>
                            </select>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>

          {/* Section: Menu Selections */}
          <section className="bg-card rounded-2xl p-5 shadow-sm border border-border">
            <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                🍽️ Món ăn trong thực đơn
              </h2>
              {eligibleRecipes.length > 0 && (
                <select
                  onChange={e => {
                    if (e.target.value) {
                      addSelection(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  defaultValue=""
                  className="form-control text-sm py-1.5 w-auto"
                >
                  <option value="" disabled>+ Chọn món thêm...</option>
                  {eligibleRecipes.map(r => (
                    <option key={r.id} value={r.id}>{r.titleVi} ({r.baseServings} suất)</option>
                  ))}
                </select>
              )}
            </div>

            {selections.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
                <p className="text-sm">Chưa chọn món nào. Vui lòng chọn món để phân bổ kho.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {selections.map(sel => {
                    const r = eligibleRecipes.find(rc => rc.id === sel.recipeId);
                    return (
                      <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} key={sel.selectionId} className="p-4 bg-background rounded-xl border border-border shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-bold text-primary">{r?.titleVi ?? sel.recipeId}</span>
                          <button
                            type="button"
                            onClick={() => removeSelection(sel.selectionId)}
                            className="text-muted-foreground hover:text-red-500 transition-colors p-1"
                            title="Bỏ món này"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-lg border border-border">
                            <span className="text-sm font-medium text-foreground">Số suất:</span>
                            <input
                              type="number"
                              min={r?.minServings ?? 1}
                              max={r?.maxServings ?? 20}
                              value={sel.servings}
                              onChange={e => {
                                const val = parseInt(e.target.value, 10);
                                updateServings(sel.selectionId, isNaN(val) ? 0 : val);
                              }}
                              className={cn(
                                "form-control w-16 text-sm py-0.5 text-center",
                                servingsErrors[sel.selectionId] && "border-red-500 ring-1 ring-red-500"
                              )}
                            />
                          </div>
                          {servingsErrors[sel.selectionId] && (
                            <span className="text-xs text-red-500 font-medium">
                              {servingsErrors[sel.selectionId]}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => promptUseAllMain(sel)}
                            className="btn btn-outline text-xs py-1.5 px-3 flex items-center gap-1"
                          >
                            <Settings size={14}/> Dùng hết nguyên liệu
                          </button>
                        </div>

                        {/* Review-scaled seasoning confirmation panel (ADR-009: never auto-scale seasonings) */}
                        {r && (() => {
                          const reviewLines = r.ingredients.filter(line => line.scaling === 'review');
                          if (reviewLines.length === 0) return null;
                          const unconfirmedCount = reviewLines.filter(line => {
                            const ov = sel.overrides?.[line.ingredientId];
                            return !ov || !Number.isFinite(ov.value) || ov.value <= 0;
                          }).length;

                          return (
                            <div
                              data-testid={`review-seasoning-panel-${sel.recipeId}`}
                              className={cn(
                                "mt-3 p-3 rounded-xl border text-xs space-y-2.5",
                                unconfirmedCount > 0
                                  ? "bg-amber-50/70 border-amber-200 text-amber-950"
                                  : "bg-emerald-50/50 border-emerald-200 text-foreground"
                              )}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold">
                                  🧂 Gia vị & định lượng cần kiểm tra ({reviewLines.length - unconfirmedCount}/{reviewLines.length} đã xác nhận)
                                </span>
                                <button
                                  type="button"
                                  data-testid={`confirm-review-quantities-${sel.recipeId}`}
                                  onClick={() => confirmReviewQuantities(sel.selectionId)}
                                  className={cn(
                                    "px-2.5 py-1 rounded-lg font-bold transition-colors",
                                    unconfirmedCount > 0
                                      ? "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                                      : "bg-emerald-600/15 text-emerald-800 border border-emerald-300"
                                  )}
                                >
                                  {unconfirmedCount > 0 ? 'Xác nhận định lượng gia vị' : 'Đã xác nhận gia vị'}
                                </button>
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                Hệ thống không tự nhân tuyến tính gia vị khi đổi khẩu phần. Vui lòng kiểm tra hoặc chỉnh lượng thực tế trước khi phân bổ kho.
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {reviewLines.map(line => {
                                  const ingObj = catalog.ingredients.find(i => i.id === line.ingredientId);
                                  const ov = sel.overrides?.[line.ingredientId];
                                  return (
                                    <div
                                      key={line.ingredientId}
                                      className="flex items-center justify-between gap-2 bg-background/90 px-2.5 py-1.5 rounded-lg border border-border/60"
                                    >
                                      <div className="min-w-0">
                                        <div className="font-semibold text-foreground truncate">
                                          {ingObj?.nameVi ?? line.ingredientId}
                                        </div>
                                        <div className="text-[10px] text-muted-foreground">
                                          Gốc ({r.baseServings} suất): {line.quantity.value} {line.quantity.unit}
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1 shrink-0">
                                        <input
                                          type="number"
                                          min="0.1"
                                          step="any"
                                          aria-label={`Định lượng ${ingObj?.nameVi ?? line.ingredientId}`}
                                          value={ov?.value ?? line.quantity.value}
                                          onChange={e => {
                                            const parsed = parseFloat(e.target.value);
                                            if (Number.isFinite(parsed) && parsed > 0) {
                                              updateReviewOverride(sel.selectionId, line.ingredientId, parsed, line.quantity.unit);
                                            }
                                          }}
                                          className="form-control w-16 text-xs py-0.5 px-1.5 text-right"
                                        />
                                        <span className="text-muted-foreground font-medium">{line.quantity.unit}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Smart Suggestion UI */}
                        {(() => {
                          const mainIng = r?.ingredients.find(i => i.role === 'main');
                          if (!mainIng) return null;
                          const ingObj = catalog.ingredients.find(i => i.id === mainIng.ingredientId);
                          const mainIngName = ingObj?.nameVi ?? mainIng.ingredientId;

                          const totalMainQuantityObj = lots
                            .filter(l => l.ingredientId === mainIng.ingredientId && l.safetyStatus === 'safe' && l.stock.kind === 'known' &&
                              (l.expiryDate === undefined || (asOfDate ? l.expiryDate >= asOfDate : true)))
                            .reduce<Quantity | null>((acc, l) => {
                              if (l.stock.kind !== 'known') return acc;
                              try {
                                const converted = convertQuantity(l.stock.quantity, mainIng.quantity.unit);
                                return acc ? addQuantities(acc, converted) : converted;
                              } catch {
                                return acc;
                              }
                            }, null);

                          const totalMainAvailable = totalMainQuantityObj ? totalMainQuantityObj.value : 0;

                          if (totalMainAvailable <= 0) return null;
                          const neededMain = r ? (mainIng.quantity.value / r.baseServings) * sel.servings : 0;

                          if (totalMainAvailable > neededMain) {
                            const surplus = totalMainAvailable - neededMain;
                            const isShowingSurplus = surplusTargetIngredientId === mainIng.ingredientId;
                            return (
                              <div className="mt-3 p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
                                <span className="text-xs font-medium text-blue-800">💡 Kho có {totalMainAvailable} {mainIng.quantity.unit} {mainIngName} (dư {surplus} {mainIng.quantity.unit}):</span>
                                <div className="flex gap-2 mt-2 flex-wrap">
                                  <button type="button" onClick={() => promptUseAllMain(sel)} className="btn btn-primary text-xs py-1 px-2">
                                    Nấu trọn {totalMainAvailable} {mainIng.quantity.unit}
                                  </button>
                                  <button type="button" onClick={() => setSurplusTargetIngredientId(prev => prev === mainIng.ingredientId ? null : mainIng.ingredientId)} className="btn btn-outline text-xs py-1 px-2 bg-white">
                                    {isShowingSurplus ? 'Ẩn gợi ý' : `Gợi ý món khác từ ${mainIngName}`}
                                  </button>
                                </div>

                                <AnimatePresence>
                                  {isShowingSurplus && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
                                      <div className="p-3 bg-white border border-blue-200 rounded-md">
                                        <div className="font-semibold text-blue-700 text-xs mb-2">
                                          🍲 Món khác có thể nấu thêm:
                                        </div>
                                        {(() => {
                                          const otherRecipes = eligibleRecipes.filter(
                                            other => other.id !== sel.recipeId &&
                                                     other.ingredients.some(ing => ing.ingredientId === mainIng.ingredientId)
                                          );
                                          if (otherRecipes.length === 0) return <span className="text-xs text-muted-foreground italic">Chưa có món khác.</span>;
                                          return (
                                            <div className="flex flex-col gap-1.5">
                                              {otherRecipes.map(otherR => (
                                                <div key={otherR.id} className="flex justify-between items-center bg-blue-50/50 p-1.5 rounded">
                                                  <span className="font-medium text-xs text-foreground">{otherR.titleVi}</span>
                                                  <button type="button" onClick={() => { addSelection(otherR.id); setSurplusTargetIngredientId(null); }} className="text-[10px] bg-primary text-white px-2 py-0.5 rounded shadow-sm hover:bg-primary-hover">
                                                    + Thêm
                                                  </button>
                                                </div>
                                              ))}
                                            </div>
                                          );
                                        })()}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          } else if (totalMainAvailable < neededMain) {
                            const shortage = neededMain - totalMainAvailable;
                            return (
                              <div className="mt-3 p-3 bg-red-50/50 border border-red-100 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <span className="text-xs font-medium text-red-800">⚠️ Thiếu {shortage} {mainIng.quantity.unit} {mainIngName} so với kho.</span>
                                <button type="button" onClick={() => promptUseAllMain(sel)} className="btn btn-outline text-xs py-1 px-2 bg-white text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300">
                                  Giảm suất vừa kho
                                </button>
                              </div>
                            );
                          } else {
                            return (
                              <div className="mt-3 p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                                <CheckCircle2 size={14} /> Vừa vặn lượng tồn ({totalMainAvailable} {mainIng.quantity.unit})
                              </div>
                            );
                          }
                        })()}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>
        </div>

        {/* Column 2: Outputs */}
        <div className="flex flex-col gap-6">

          {/* Section: Allocation */}
          <section className="bg-card rounded-2xl p-5 shadow-sm border border-border">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              📊 Phân bổ kho (T06)
            </h2>

            {!asOfDate ? (
              <div className="p-4 bg-amber-50 text-amber-800 rounded-xl border border-amber-200 text-sm font-medium flex gap-2">
                <AlertCircle size={18} className="shrink-0" />
                Vui lòng chọn Ngày nấu ở trên cùng để kích hoạt phân bổ kho.
              </div>
            ) : allocationErrors.length > 0 ? (
              <div className="p-4 bg-red-50 text-red-800 rounded-xl border border-red-200 text-sm">
                <p className="font-bold mb-2 flex items-center gap-2"><AlertCircle size={18}/> Không thể phân bổ kho:</p>
                <ul className="list-disc pl-5 space-y-1">
                  {allocationErrors.map((err, idx) => <li key={idx}>{err}</li>)}
                </ul>
              </div>
            ) : !allocation ? (
              <div className="py-8 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border text-sm">
                Chưa có dữ liệu phân bổ.
              </div>
            ) : (
              <div className="space-y-4">
                {allocation.warnings.length > 0 && (
                  <div className="p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-sm font-medium space-y-1">
                    {allocation.warnings.map((w, idx) => <div key={idx} className="flex gap-2 items-start"><AlertCircle size={16} className="shrink-0 mt-0.5"/> {w}</div>)}
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  {allocation.perDish.map(dish => {
                    const r = eligibleRecipes.find(rc => rc.id === selections.find(s => s.selectionId === dish.selectionId)?.recipeId);
                    return (
                      <details key={dish.selectionId} open className="bg-background border border-border rounded-xl overflow-hidden group">
                        <summary className="p-3 bg-muted/30 font-semibold text-foreground cursor-pointer hover:bg-muted/50 transition-colors list-none flex justify-between items-center">
                          <span className="flex items-center gap-2">
                            <span className="text-primary group-open:rotate-90 transition-transform">▸</span> {r?.titleVi ?? dish.selectionId}
                          </span>
                          <span className="text-xs font-normal text-muted-foreground px-2 py-1 bg-white rounded-md border border-border shadow-sm">
                            {dish.lines.length} nguyên liệu
                          </span>
                        </summary>
                        <div className="p-3 border-t border-border">
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                              <thead className="text-xs text-muted-foreground bg-muted/20">
                                <tr>
                                  <th className="px-3 py-2 rounded-l-md">Nguyên liệu</th>
                                  <th className="px-3 py-2">Cần</th>
                                  <th className="px-3 py-2">Kho xuất</th>
                                  <th className="px-3 py-2 rounded-r-md">Thiếu</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border/50">
                                {dish.lines.map(line => {
                                  const ing = catalog.ingredients.find(i => i.id === line.ingredientId);
                                  return (
                                    <tr key={line.ingredientId} className="hover:bg-muted/10 transition-colors">
                                      <td className="px-3 py-2 font-medium">{ing?.nameVi ?? line.ingredientId}</td>
                                      <td className="px-3 py-2 text-muted-foreground">{line.requiredTotal.value} {line.requiredTotal.unit}</td>
                                      <td className="px-3 py-2 text-emerald-600 font-medium">{line.assignedFromStock.value} {line.assignedFromStock.unit}</td>
                                      <td className={cn("px-3 py-2", line.shortage.value > 0 ? "text-red-500 font-bold" : "text-muted-foreground")}>
                                        {line.shortage.value} {line.shortage.unit}
                                        {line.unknownStock && <span className="text-[10px] ml-1 text-amber-500">(chưa rõ)</span>}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </details>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Section: Global Shopping List */}
          <section className="bg-card rounded-2xl p-5 shadow-sm border border-border">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                🛒 Tổng hợp mua sắm
              </h2>
              {allocation && onNavigateToChecklist && (
                needsReevaluation ? (
                  <button
                    type="button"
                    onClick={() => onResolveReevaluation?.()}
                    className="btn bg-orange-600 hover:bg-orange-700 text-white text-sm py-1.5 shadow-sm flex items-center gap-1"
                  >
                    Rà soát xong (Dữ liệu thay đổi)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateToChecklist(allocation, purchasePlan ?? undefined)}
                    className="btn btn-secondary text-sm py-1.5 shadow-sm flex items-center gap-1"
                  >
                    Checklist Mua <CheckCircle2 size={16}/>
                  </button>
                )
              )}
            </div>

            {!allocation ? (
              <div className="text-sm text-muted-foreground italic">
                Chờ phân bổ kho...
              </div>
            ) : allocation.shopping.lines.length === 0 ? (
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-sm font-medium flex items-center gap-2">
                <CheckCircle2 size={18} /> Đủ nguyên liệu cho thực đơn!
              </div>
            ) : (
              <div className="overflow-x-auto bg-background rounded-xl border border-border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-foreground text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 font-semibold rounded-tl-xl">Nguyên liệu</th>
                      <th className="px-4 py-3 font-semibold">Cần mua</th>
                      <th className="px-4 py-3 font-semibold rounded-tr-xl">Đóng gói</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {allocation.shopping.lines.map(line => {
                      const ing = catalog.ingredients.find(i => i.id === line.ingredientId);
                      const planLine = purchasePlan?.lines.find(pl => pl.ingredientId === line.ingredientId);
                      return (
                        <tr key={line.ingredientId} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-semibold text-foreground">{ing?.nameVi ?? line.ingredientId}</td>
                          <td className="px-4 py-3">
                            {line.unknownStock ? (
                              <span className="text-amber-600 text-xs font-medium bg-amber-100 px-2 py-1 rounded-md">Kiểm tra kho</span>
                            ) : (
                              <span className="text-red-500 font-bold">{line.purchaseQuantity?.value ?? 0} {line.purchaseQuantity?.unit ?? line.requiredTotal.unit}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {planLine && planLine.status === 'pack-rounded' ? (
                              <span className="text-primary font-bold bg-primary/10 px-2 py-1 rounded-md text-xs">
                                {planLine.packCount} gói ({planLine.buyQuantity?.value}{planLine.buyQuantity?.unit})
                              </span>
                            ) : planLine && planLine.status === 'unresolved-pack' ? (
                              <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-xs font-medium">
                                Chưa có quy cách đóng gói đã xác minh
                              </span>
                            ) : (
                              <span className="text-muted-foreground text-xs italic">—</span>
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

      {/* Footer Controls */}
      <footer className="fixed bottom-16 md:bottom-0 left-0 md:left-[260px] right-0 p-3 bg-card/80 backdrop-blur-md border-t border-border z-20 flex flex-wrap justify-between items-center gap-3 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setAcknowledged(true)}
            disabled={!allocation}
            className={cn(
              "btn text-sm py-1.5 flex items-center gap-1 shadow-sm",
              allocation ? "bg-emerald-600 hover:bg-emerald-700 text-white border-transparent" : "btn-outline opacity-50"
            )}
          >
            <CheckCircle2 size={16} /> Xác nhận nháp
          </button>
          <button
            type="button"
            onClick={handleSaveSession}
            disabled={needsReevaluation}
            title={needsReevaluation ? 'Phiên làm việc cần được rà soát trước khi lưu' : 'Lưu phiên vào IndexedDB'}
            className={cn(
              "btn text-sm py-1.5 flex items-center gap-1 shadow-sm transition-all",
              needsReevaluation ? "bg-muted text-muted-foreground cursor-not-allowed opacity-60" : "btn-primary"
            )}
          >
            <Save size={16} /> Lưu (IndexedDB)
          </button>
        </div>

        <div className="flex gap-2 flex-wrap items-center">
          <button
            type="button"
            onClick={handleExportJson}
            className="btn btn-outline text-sm py-1.5 flex items-center gap-1 bg-white hover:bg-muted"
          >
            <Download size={16} /> Xuất JSON
          </button>
          <label className="btn btn-outline text-sm py-1.5 flex items-center gap-1 bg-white cursor-pointer m-0 hover:bg-muted">
            <Upload size={16} /> Nhập JSON
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
        </div>
      </footer>

      {/* Q02 Modal */}
      <AnimatePresence>
        {q02Prompt && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 z-[9999]">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-card p-6 rounded-2xl max-w-md w-full shadow-2xl border border-border">
              <h3 className="text-xl font-bold text-primary mb-3 flex items-center gap-2">
                <Settings size={24} /> Điều chỉnh thông minh
              </h3>
              <div className="text-foreground text-sm space-y-3 leading-relaxed">
                <p>
                  Món <strong className="text-primary">{q02Prompt.recipeTitle}</strong> cần dùng <strong className="text-primary">{q02Prompt.mainIngredientName}</strong> (Kho hiện có <strong>{q02Prompt.totalAvailable} {q02Prompt.unit}</strong>).
                </p>
                <div className="bg-muted p-3 rounded-xl border border-border">
                  Hệ thống đề xuất nâng số suất ăn từ <strong className="text-red-500 line-through mr-1">{q02Prompt.currentServings}</strong> lên <strong className="text-emerald-600 text-lg">{q02Prompt.proposedServings}</strong> để tận dụng triệt để lượng tồn kho này.
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setQ02Prompt(null)} className="btn btn-outline">
                  Hủy bỏ
                </button>
                <button type="button" onClick={confirmQ02} className="btn btn-primary">
                  Đồng ý điều chỉnh
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

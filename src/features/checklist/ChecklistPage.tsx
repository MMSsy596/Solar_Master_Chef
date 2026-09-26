import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, ChefHat, Star, ArrowLeft, Users, Link as LinkIcon, Copy, X, CheckCircle2, AlertTriangle, Info, Lightbulb, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';
import React, { useState, useMemo, useEffect } from 'react';
import type { AllocationResult, MenuSelection, Recipe, Ingredient } from '../../domain/types';
import type { PurchasePlan } from '../../domain/shopping';
import { scheduleCooking, type ScheduleOutput, type StepSidecarAnnotation } from '../../domain/schedule';
import { RatingComponent, RatingBackupControls, getRecipeContentRevision } from '../ratings';
import { getIngredientSelectionTip } from '../../data/defaultCatalog';
import { localDateTimeToUtc } from '../../lib/dateUtils';
import {
  encodeShoppingSharePayload,
  decodeShoppingSharePayload,
  type ShoppingSharePayload,
  type SharedShoppingItem,
} from './groupShopping';

export interface ChecklistPageProps {
  allocation: AllocationResult | null;
  purchasePlan?: PurchasePlan | null;
  selections: MenuSelection[];
  recipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  asOfDate?: string;
  annotations?: Record<string, Record<string, StepSidecarAnnotation>>;
  onNavigateToMenu?: () => void;
}

export const ChecklistPage: React.FC<ChecklistPageProps> = ({
  allocation,
  purchasePlan,
  selections,
  recipes,
  ingredients,
  asOfDate = '',
  annotations = {},
  onNavigateToMenu,
}) => {
  const [checkedShoppingIds, setCheckedShoppingIds] = useState<Set<string>>(new Set());
  const [checkedStepKeys, setCheckedStepKeys] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'shopping' | 'cooking' | 'rating'>('shopping');
  const [expandedTipIds, setExpandedTipIds] = useState<Set<string>>(new Set());
  const [importedSharedItems, setImportedSharedItems] = useState<SharedShoppingItem[]>([]);
  const [ratingsRefreshKey, setRatingsRefreshKey] = useState<number>(0);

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
        if (decoded.items && decoded.items.length > 0) {
          setImportedSharedItems(decoded.items);
        }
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

  // Lập lịch nấu tuần tự thông qua công cụ phân tích DAG T09
  const scheduleResult: ScheduleOutput | null = useMemo(() => {
    if (selections.length === 0 || !asOfDate) return null;

    // Chuẩn bị chú thích sidecar cho từng công thức trong thực đơn
    const sidecarAnnotations: Record<string, StepSidecarAnnotation> = {};
    for (const sel of selections) {
      const r = recipeMap.get(sel.recipeId);
      if (!r) continue;
      const baseAnnotations = annotations[r.id];
      if (!baseAnnotations) continue;
      
      for (const step of r.steps) {
        const key = `${sel.selectionId}:${step.id}`;
        if (baseAnnotations[step.id]) {
          sidecarAnnotations[key] = baseAnnotations[step.id];
        }
      }
    }

    const startTimeIso = localDateTimeToUtc(asOfDate, '10:00:00', 'Asia/Ho_Chi_Minh');

    const res = scheduleCooking({
      catalog: { recipes: recipes as Recipe[] },
      selections,
      startTimeIso,
      timeZone: 'Asia/Ho_Chi_Minh',
      sidecarAnnotations,
    });

    return res.ok ? res.value : null;
  }, [selections, recipes, asOfDate, recipeMap, annotations]);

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


  // Lọc danh sách nguyên liệu cần mua: từ allocation cục bộ hoặc snapshot được chia sẻ
  const shoppingItems = useMemo(() => {
    if (allocation) {
      return allocation.shopping.lines.filter(l => l.shortage.value > 0 || l.unknownStock);
    }
    if (importedSharedItems.length > 0) {
      return importedSharedItems.map(item => ({
        ingredientId: item.ingredientId,
        unknownStock: !!item.unknownStock,
        missingEligibleLot: false,
        requiredTotal: { value: 0, unit: item.quantityUnit || 'g' },
        assignedFromStock: { value: 0, unit: item.quantityUnit || 'g' },
        shortage: { value: item.quantityValue || 0, unit: item.quantityUnit || 'g' },
        purchaseQuantity: item.quantityValue ? { value: item.quantityValue, unit: item.quantityUnit || 'g' } : null,
      }));
    }
    return [];
  }, [allocation, importedSharedItems]);

  return (
    <div className="flex flex-col w-full p-4 md:p-6 mx-auto max-w-5xl animate-in fade-in duration-500">
      <header className="mb-6 flex flex-col md:flex-row md:justify-between md:items-start gap-4 bg-card rounded-2xl p-5 shadow-sm border border-border">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight flex items-center gap-2">
            ✅ Danh sách Mua sắm & Nấu nướng
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Theo dõi danh sách mua sắm, nấu nướng và đánh giá.
          </p>
        </div>

        {onNavigateToMenu && (
          <button
            type="button"
            onClick={onNavigateToMenu}
            className="btn btn-outline text-sm whitespace-nowrap shrink-0 flex items-center gap-1 bg-white hover:bg-muted"
          >
            <ArrowLeft size={16}/> Quay lại Thực đơn
          </button>
        )}
      </header>

      {/* Tabs */}
      <div className="flex border-b border-border mb-6 overflow-x-auto custom-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('shopping')}
          className={cn(
            "px-5 py-3 whitespace-nowrap border-b-2 font-semibold text-sm transition-colors flex items-center gap-2",
            activeTab === 'shopping' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
          )}
        >
          <ShoppingCart size={16} /> Cần Mua Sắm ({shoppingItems.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cooking')}
          className={cn(
            "px-5 py-3 whitespace-nowrap border-b-2 font-semibold text-sm transition-colors flex items-center gap-2",
            activeTab === 'cooking' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
          )}
        >
          <ChefHat size={16} /> Lịch Nấu Tuần Tự ({scheduleResult?.timeline?.length ?? 0})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rating')}
          className={cn(
            "px-5 py-3 whitespace-nowrap border-b-2 font-semibold text-sm transition-colors flex items-center gap-2",
            activeTab === 'rating' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
          )}
        >
          <Star size={16} /> Đánh Giá ({selections.length})
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* Tab Content: Shopping */}
        {activeTab === 'shopping' && (
          <motion.section
            key="shopping"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {shareNotice && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-sm flex justify-between items-center shadow-sm">
                <span className="flex items-center gap-2"><Info size={16}/> {shareNotice}</span>
                <button onClick={() => setShareNotice(null)} className="text-blue-500 hover:text-blue-700 p-1">
                  <X size={16}/>
                </button>
              </div>
            )}

            <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Danh sách nguyên liệu cần mua
                </h2>
                <span className="text-sm text-muted-foreground font-medium">
                  Đã mua: <span className="text-primary">{checkedShoppingIds.size}</span> / {shoppingItems.length} món
                </span>
              </div>

              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowGroupPanel(prev => !prev)}
                  className="btn btn-outline text-sm py-1.5 flex items-center gap-2"
                >
                  <Users size={16}/> {showGroupPanel ? 'Ẩn nhóm' : 'Phân công'}
                </button>

                <button
                  type="button"
                  onClick={() => { setShowShareModal(true); setCopiedNotice(false); }}
                  className="btn btn-primary text-sm py-1.5 flex items-center gap-2 shadow-sm"
                >
                  <LinkIcon size={16}/> Chia sẻ
                </button>
              </div>
            </div>

            {/* Panel Phân công nhóm */}
            <AnimatePresence>
              {showGroupPanel && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-6 overflow-hidden">
                  <div className="bg-muted/40 rounded-2xl p-5 border border-border">
                    <div className="font-bold text-foreground text-sm mb-3 flex items-center gap-2">
                      <Users size={16} className="text-primary"/> Thành viên mua sắm:
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {members.map(m => (
                        <span key={m} className="bg-white border border-border text-foreground px-3 py-1 rounded-full text-sm font-medium shadow-sm">
                          👤 {m}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2 items-center flex-wrap mb-4">
                      <input
                        type="text"
                        placeholder="Thêm người (vd: Nam, Mẹ...)"
                        value={newMemberName}
                        onChange={e => setNewMemberName(e.target.value)}
                        className="form-control text-sm w-48"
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
                        className="btn btn-secondary text-sm py-1.5 px-3"
                      >
                        + Thêm
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-sm bg-white p-2 rounded-lg border border-border inline-flex shadow-sm">
                      <label htmlFor="filter-member-select" className="font-semibold text-muted-foreground whitespace-nowrap pl-2">
                        Lọc người phụ trách:
                      </label>
                      <select
                        id="filter-member-select"
                        value={filterMember}
                        onChange={e => setFilterMember(e.target.value)}
                        className="form-control border-none bg-transparent py-1 pl-1 text-sm font-bold text-primary focus:ring-0 cursor-pointer"
                      >
                        <option value="all">Tất cả ({shoppingItems.length})</option>
                        {members.map(m => {
                          const count = shoppingItems.filter(item => (assignments[item.ingredientId] || 'Bản thân') === m).length;
                          return <option key={m} value={m}>{m} ({count})</option>;
                        })}
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {(!allocation && importedSharedItems.length === 0) ? (
              <div className="p-8 text-center bg-muted/30 rounded-2xl border border-dashed border-border text-muted-foreground flex flex-col items-center gap-2">
                <ShoppingCart size={40} className="text-muted-foreground/50"/>
                <p className="font-bold text-foreground">Chưa có thực đơn được phân bổ</p>
                <p className="text-sm">Vui lòng vào tab "Thực đơn" để chọn món.</p>
              </div>
            ) : shoppingItems.length === 0 ? (
              <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-800 flex flex-col items-center gap-2">
                <CheckCircle2 size={40} className="text-emerald-500"/>
                <p className="font-bold text-lg">Kho đã có đủ toàn bộ nguyên liệu!</p>
                <p className="text-sm">Không cần phải mua thêm bất kỳ nguyên liệu nào.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {shoppingItems
                    .filter(item => filterMember === 'all' || (assignments[item.ingredientId] || 'Bản thân') === filterMember)
                    .map(item => {
                    const isChecked = checkedShoppingIds.has(item.ingredientId);
                    const ing = ingredientMap.get(item.ingredientId);
                    const displayName = ing?.nameVi ?? importedSharedItems.find(it => it.ingredientId === item.ingredientId)?.nameVi ?? item.ingredientId;
                    const planLine = purchasePlan?.lines.find(pl => pl.ingredientId === item.ingredientId);
                    const currentAssignee = assignments[item.ingredientId] || 'Bản thân';

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        key={item.ingredientId}
                        className={cn(
                          "p-4 rounded-xl border transition-all duration-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center",
                          isChecked ? "bg-muted/30 border-transparent shadow-none opacity-60 grayscale-[0.5]" : "bg-card border-border shadow-sm hover:border-primary/30"
                        )}
                      >
                        <label className="flex items-start gap-4 flex-1 cursor-pointer w-full group">
                          <input type="checkbox" className="form-checkbox w-5 h-5 mt-1 rounded text-primary focus:ring-primary transition-all group-hover:ring-2 ring-offset-1"
                            checked={isChecked}
                            onChange={() => toggleShoppingCheck(item.ingredientId)}
                          />
                          <div className={cn("flex-1", isChecked && "line-through text-muted-foreground")}>
                            <div className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                              {displayName}
                            </div>
                            <div className="text-sm mt-1 flex flex-wrap gap-1 items-center">
                              {item.unknownStock ? (
                                <span className="text-amber-600 font-semibold flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md text-xs">
                                  <AlertTriangle size={12}/> Kiểm tra kho thực tế
                                </span>
                              ) : (
                                <span>
                                  Thiếu: <strong className={cn(isChecked ? "text-muted-foreground" : "text-red-500")}>{item.purchaseQuantity?.value} {item.purchaseQuantity?.unit}</strong>
                                  {planLine && planLine.status === 'pack-rounded' && (
                                    <span className={cn("ml-2 font-semibold bg-primary/10 px-2 py-0.5 rounded-md text-xs", isChecked ? "text-muted-foreground" : "text-primary")}>
                                      Mua {planLine.packCount} gói ({planLine.buyQuantity?.value}{planLine.buyQuantity?.unit})
                                    </span>
                                  )}
                                  {planLine && planLine.status === 'unresolved-pack' && (
                                    <span className={cn("ml-2 font-semibold bg-amber-50 text-amber-600 px-2 py-0.5 rounded-md text-xs", isChecked && "grayscale opacity-70")}>
                                      Chưa có quy cách đóng gói đã xác minh
                                    </span>
                                  )}
                                </span>
                              )}
                            </div>

                            <div className="mt-2" onClick={e => e.preventDefault()}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  toggleTip(item.ingredientId);
                                }}
                                className="text-amber-600 text-xs font-bold flex items-center gap-1 hover:text-amber-700 transition-colors p-1 -ml-1 rounded hover:bg-amber-50"
                              >
                                <Lightbulb size={12}/> {expandedTipIds.has(item.ingredientId) ? 'Ẩn mẹo' : 'Thông tin chọn mua'}
                              </button>
                              
                              <AnimatePresence>
                                {expandedTipIds.has(item.ingredientId) && (
                                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                    <div className="mt-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 shadow-sm leading-relaxed" onClick={e => e.stopPropagation()}>
                                      <strong>💡 Mẹo:</strong> {getIngredientSelectionTip(item.ingredientId, ing?.nameVi)}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </label>

                        <div className="flex items-center gap-2 w-full sm:w-auto bg-muted/40 p-1.5 rounded-lg border border-border/50 shrink-0">
                          <label htmlFor={`assign-${item.ingredientId}`} className="text-xs font-semibold text-muted-foreground whitespace-nowrap pl-1">
                            Giao cho:
                          </label>
                          <select
                            id={`assign-${item.ingredientId}`}
                            value={currentAssignee}
                            onChange={e => setAssignments(prev => ({ ...prev, [item.ingredientId]: e.target.value }))}
                            className="form-control text-xs py-1 border-none bg-white font-bold text-foreground cursor-pointer"
                          >
                            {members.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                <div className="mt-4 text-xs text-muted-foreground italic text-center">
                  * Đánh dấu đã mua chỉ lưu tạm trong phiên, không tự động cộng vào kho tồn thực tế.
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* Tab Content: Cooking Schedule */}
        {activeTab === 'cooking' && (
          <motion.section
            key="cooking"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
              <h2 className="text-lg font-bold text-foreground">
                Lịch trình nấu nướng tuần tự
              </h2>
              {scheduleResult?.totalDurationMinutes !== null && scheduleResult?.totalDurationMinutes !== undefined && (
                <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full flex items-center gap-2">
                  <Clock size={16}/> Tổng thời gian: {scheduleResult.totalDurationMinutes} phút
                </span>
              )}
            </div>

            {!scheduleResult || scheduleResult.status === 'INVALID' ? (
              <div className="p-6 bg-red-50 rounded-2xl border border-red-200 text-red-800">
                <p className="font-bold flex items-center gap-2 mb-2"><AlertTriangle size={18}/> Dữ liệu nấu không hợp lệ:</p>
                <ul className="list-disc pl-5 text-sm space-y-1">
                  {scheduleResult?.errors.map((e, idx) => <li key={idx}>{e}</li>)}
                </ul>
              </div>
            ) : scheduleResult.status === 'BLOCKED' ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-800">
                <p className="font-bold flex items-center gap-2 mb-2"><AlertTriangle size={18}/> Lịch nấu bị chặn do rủi ro an toàn:</p>
                <ul className="list-disc pl-5 text-sm space-y-1">
                  {scheduleResult.errors.map((e, idx) => <li key={idx}>{e}</li>)}
                </ul>
              </div>
            ) : !scheduleResult.timeline || scheduleResult.timeline.length === 0 ? (
              <div className="p-8 text-center bg-muted/30 rounded-2xl border border-dashed border-border text-muted-foreground flex flex-col items-center gap-2">
                <ChefHat size={40} className="text-muted-foreground/50"/>
                <p className="font-bold text-foreground">Chưa có bước nấu nào</p>
                <p className="text-sm">Vui lòng chọn món trong thực đơn trước.</p>
              </div>
            ) : (
              <div className="relative border-l-2 border-primary/30 ml-3 md:ml-6 pl-5 md:pl-8 py-2 space-y-8">
                <AnimatePresence>
                  {scheduleResult.timeline.map((step, idx) => {
                    const stepKey = `${step.selectionId}:${step.stepId}`;
                    const isChecked = checkedStepKeys.has(stepKey);
                    const r = recipeMap.get(step.recipeId);

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        key={stepKey}
                        className={cn(
                          "relative p-4 rounded-xl border transition-all duration-300",
                          isChecked ? "bg-muted/30 border-transparent shadow-none opacity-60 grayscale-[0.5]" : "bg-card border-border shadow-sm hover:shadow-md hover:border-primary/40"
                        )}
                      >
                        {/* Timeline dot */}
                        <div className={cn(
                          "absolute -left-[29px] md:-left-[41px] top-5 w-4 h-4 rounded-full border-2 transition-colors",
                          isChecked ? "bg-muted border-muted-foreground" : "bg-background border-primary"
                        )}></div>

                        <label className="flex items-start gap-3 w-full cursor-pointer group">
                          <input type="checkbox" className="form-checkbox w-5 h-5 mt-1 rounded text-primary focus:ring-primary transition-all group-hover:ring-2 ring-offset-1"
                            checked={isChecked}
                            onChange={() => toggleStepCheck(stepKey)}
                          />
                          <div className={cn("flex-1", isChecked && "line-through text-muted-foreground")}>
                            <div className="flex justify-between items-start flex-wrap gap-2 mb-2">
                              <span className="font-bold text-base text-foreground group-hover:text-primary transition-colors pr-2">
                                Bước {idx + 1}: {step.titleVi} <span className="font-normal text-muted-foreground text-sm ml-1">({r?.titleVi ?? step.recipeId})</span>
                              </span>
                              <span className={cn(
                                "text-[10px] px-2 py-0.5 rounded font-bold tracking-wider uppercase shrink-0",
                                step.stage === 'prep' ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                              )}>
                                {step.stage}
                              </span>
                            </div>

                            <div className="text-xs text-muted-foreground flex flex-wrap gap-2 items-center">
                              <span className="bg-muted/80 px-2 py-1 rounded-md font-medium text-foreground">⏱️ {step.durationMinutes}p</span>
                              <span>({step.activeMinutes}p chủ động {step.passiveMinutes > 0 ? `+ ${step.passiveMinutes}p chờ` : ''})</span>
                              {step.equipment.length > 0 && <span className="ml-2 text-primary font-medium">🔧 {step.equipment.join(', ')}</span>}
                            </div>
                          </div>
                        </label>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.section>
        )}

        {/* Tab Content: Personal Rating */}
        {activeTab === 'rating' && (
          <motion.section
            key="rating"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Star size={20} className="text-amber-500 fill-amber-500"/> Đánh giá món ăn
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Lưu lại cảm nhận và kinh nghiệm nấu cho từng món trong thực đơn.
                </p>
              </div>
              <RatingBackupControls onImportSuccess={() => setRatingsRefreshKey((k) => k + 1)} />
            </div>

            {selections.length === 0 ? (
              <div className="p-8 text-center bg-muted/30 rounded-2xl border border-dashed border-border text-muted-foreground flex flex-col items-center gap-2">
                <Star size={40} className="text-muted-foreground/50"/>
                <p className="font-bold text-foreground">Thực đơn rỗng</p>
                <p className="text-sm">Vui lòng chọn món để bắt đầu đánh giá.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {selections.map((sel) => {
                  const r = recipeMap.get(sel.recipeId);
                  if (!r) {
                    return (
                      <div
                        key={sel.selectionId}
                        data-testid={`rating-unavailable-${sel.recipeId}`}
                        className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 flex flex-col gap-2"
                      >
                        <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
                          <AlertTriangle size={18} className="text-amber-600 shrink-0" />
                          <span>Món ăn không khả dụng trong danh mục hiện tại</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Công thức <strong className="font-mono text-foreground">{sel.recipeId}</strong> không còn tồn tại trong danh mục công thức hiện tại. Phiên đã lưu cần được đánh giá lại (re-evaluate) tại trang Thực đơn trước khi có thể đánh giá món ăn.
                        </p>
                        {onNavigateToMenu && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={onNavigateToMenu}
                              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors"
                            >
                              Đến trang Thực đơn để đánh giá lại
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <RatingComponent
                      key={`${sel.selectionId}-${ratingsRefreshKey}`}
                      recipeId={sel.recipeId}
                      recipeTitle={r.titleVi}
                      recipeRevision={getRecipeContentRevision(r)}
                    />
                  );
                })}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} className="bg-card w-full max-w-lg rounded-2xl shadow-2xl border border-border p-6 flex flex-col">
              <h3 className="text-xl font-bold text-foreground mb-2 flex items-center gap-2">
                <LinkIcon size={20} className="text-primary"/> Chia sẻ danh sách
              </h3>
              <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                Dữ liệu được đóng gói trực tiếp trong liên kết. Bất kỳ ai có liên kết đều có thể đọc nội dung.
              </p>

              {(() => {
                const payloadItems: SharedShoppingItem[] = shoppingItems.map(item => {
                  const ing = ingredientMap.get(item.ingredientId);
                  const nameVi = ing?.nameVi ?? importedSharedItems.find(it => it.ingredientId === item.ingredientId)?.nameVi ?? item.ingredientId;
                  return {
                    ingredientId: item.ingredientId,
                    nameVi,
                    quantityValue: item.purchaseQuantity?.value ?? item.shortage.value,
                    quantityUnit: item.purchaseQuantity?.unit ?? item.shortage.unit,
                    unknownStock: item.unknownStock,
                  };
                });
                const payload: ShoppingSharePayload = {
                  version: 1,
                  title: 'Danh sách đi chợ',
                  asOfDate,
                  members,
                  assignments,
                  completedIds: Array.from(checkedShoppingIds),
                  items: payloadItems,
                };
                const code = encodeShoppingSharePayload(payload);
                const shareUrl = typeof window !== 'undefined'
                  ? `${window.location.origin}${window.location.pathname}#share=${code}`
                  : `#share=${code}`;

                return (
                  <div className="mb-6">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        className="form-control text-sm font-mono bg-muted flex-1"
                        onClick={e => (e.target as HTMLInputElement).select()}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard?.writeText) {
                            navigator.clipboard.writeText(shareUrl);
                            setCopiedNotice(true);
                            setTimeout(() => setCopiedNotice(false), 3000);
                          }
                        }}
                        className="btn btn-primary whitespace-nowrap shadow-sm px-4"
                      >
                        <Copy size={16}/> Sao chép
                      </button>
                    </div>
                    {copiedNotice && (
                      <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-emerald-600 text-xs font-bold mt-2 flex items-center gap-1">
                        <CheckCircle2 size={12}/> Đã sao chép vào bộ nhớ tạm!
                      </motion.div>
                    )}
                  </div>
                );
              })()}

              <div className="border-t border-border pt-5">
                <div className="font-bold text-foreground text-sm mb-3">
                  📥 Nhập liên kết hoặc mã chia sẻ:
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Dán URL hoặc mã #share=..."
                    value={shareCodeInput}
                    onChange={e => setShareCodeInput(e.target.value)}
                    className="form-control text-sm flex-1"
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
                        setShareNotice('Đã nhập và tải danh sách chia sẻ bản sao thành công!');
                      } else {
                        alert('Mã chia sẻ không hợp lệ hoặc dữ liệu bị hỏng.');
                      }
                    }}
                    className="btn btn-secondary whitespace-nowrap px-4"
                  >
                    Tải danh sách
                  </button>
                </div>
              </div>

              <div className="mt-8 text-right">
                <button type="button" onClick={() => setShowShareModal(false)} className="btn btn-outline text-sm px-6">
                  Đóng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, CalendarDays, Search, ListChecks, BookOpen, ChefHat, ShieldCheck } from 'lucide-react';
import { cn } from './lib/utils';
import { useLiveCatalog } from './hooks/useLiveCatalog';
import { getEligibleRecipes, currentExposure } from './domain/recipeEligibility';
import { reevaluateSessionAgainstCatalog } from './domain/sessionReevaluation';
import { getLocalDateString } from './lib/dateUtils';
import type { AllocationResult, InventoryLot, MenuSelection } from './domain/types';
import { allocateMenu } from './domain/allocate';
import { aggregateShopping, type PurchasePlan } from './domain/shopping';
import { MenuPage } from './pages/Menu';
import { RecommendPage } from './features/recommend/RecommendPage';
import { ChecklistPage } from './features/checklist/ChecklistPage';
import { WikiPage } from './features/wiki/WikiPage';
import { ChefChatAssistant } from './features/chat/ChefChatAssistant';
import { createSessionRepository } from './repositories/session';
import { useAppRouter } from './router/useAppRouter';
import { APP_PATHS } from './router/routeContract';
import { NotFoundPage } from './router/NotFoundPage';
import { RecipeRouteDetail } from './router/RecipeRouteDetail';
import { ResearchLabPage } from './features/research/ResearchLabPage';
import { EditorialStudioPage } from './features/editorial/EditorialStudioPage';
import { applySeoToDocument } from './seo/seoDom';
import { resolveRouteSeoMetadata } from './seo/seoProjection';
import './style.css';

const pageTransition = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -15 },
  transition: { duration: 0.3, ease: "easeOut" as const }
};

export function App() {
  const { route, navigate } = useAppRouter();
  const mainRef = useRef<HTMLElement | null>(null);
  const activeTab = route.id === 'wiki-detail'
    ? 'wiki'
    : route.id === 'not-found'
      ? null
      : route.id;

  const { catalog, catalogRevision, stepAnnotations, refreshCatalog } = useLiveCatalog();
  const repo = React.useMemo(() => createSessionRepository(), []);

  const [isInitializing, setIsInitializing] = useState(true);
  const isInitializingRef = useRef(true);
  const isDirtyRef = useRef(false);
  const saveInFlightRef = useRef(false);
  const sessionRevisionRef = useRef<number | null>(null);

  const [inventorySnapshot, setInventorySnapshot] = useState<InventoryLot[]>([]);
  const [selections, setSelections] = useState<MenuSelection[]>([]);
  const [asOfDate, setAsOfDate] = useState<string>(() => getLocalDateString());
  const [sessionRevision, setSessionRevision] = useState<number | null>(null);
  const [needsReevaluation, setNeedsReevaluation] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string>('');

  const handleSetInventorySnapshot = useCallback((action: React.SetStateAction<InventoryLot[]>) => {
    isDirtyRef.current = true;
    setInventorySnapshot(action);
  }, []);

  const handleSetSelections = useCallback((action: React.SetStateAction<MenuSelection[]>) => {
    isDirtyRef.current = true;
    setSelections(action);
  }, []);

  const handleSetAsOfDate = useCallback((action: React.SetStateAction<string>) => {
    isDirtyRef.current = true;
    setAsOfDate(action);
  }, []);

  const fetchSession = useCallback(async () => {
    const result = await repo.load(catalogRevision);
    if (result.ok && result.value.session) {
      const eligible = getEligibleRecipes(catalog.recipes, currentExposure);
      const eligibleSet = new Set(eligible.map(r => r.id));
      const hasIneligible = result.value.session.selections.some(s => !eligibleSet.has(s.recipeId));

      setInventorySnapshot(result.value.session.inventorySnapshot);
      setSelections(result.value.session.selections);
      if (result.value.session.asOfDate) {
        setAsOfDate(result.value.session.asOfDate);
      }
      setSessionRevision(result.value.session.revision);
      sessionRevisionRef.current = result.value.session.revision;
      setNeedsReevaluation(result.value.needsReevaluation || hasIneligible);
      if (hasIneligible) {
        setSaveError(`Phiên làm việc chứa món không đủ điều kiện cho môi trường ${currentExposure}. Vui lòng rà soát lại.`);
      }
    } else {
      setInventorySnapshot([]);
      setSelections([]);
      setSessionRevision(null);
      sessionRevisionRef.current = null;
    }
    isInitializingRef.current = false;
    setIsInitializing(false);
    isDirtyRef.current = false;
  }, [repo, catalogRevision, catalog.recipes]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  useLayoutEffect(() => {
    if (
      route.id === 'checklist' &&
      route.mode === 'path' &&
      route.shareCode &&
      /^[A-Za-z0-9_-]+$/.test(route.shareCode) &&
      !window.location.hash.startsWith('#share=')
    ) {
      const nextUrl = `${window.location.pathname}${window.location.search}#share=${route.shareCode}`;
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [route.id, route.mode, route.shareCode]);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    const heading = document.getElementById('app-route-heading');
    heading?.focus();
  }, [route.canonicalPath, route.search]);

  useEffect(() => {
    const siteOrigin =
      (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined) ||
      window.location.origin;
    const seo = resolveRouteSeoMetadata({
      route,
      approvedRecipes: catalog.recipes,
      ingredients: catalog.ingredients,
      siteOrigin,
    });
    applySeoToDocument(document, seo);
  }, [route, catalog.recipes, catalog.ingredients]);

  const handleExplicitSave = async (): Promise<{ ok: boolean; code?: string; message?: string }> => {
    setSaveError(null);
    if (needsReevaluation) {
      const msg = 'Phiên làm việc cần rà soát lại theo danh mục mới trước khi lưu (REEVALUATION_REQUIRED).';
      setSaveError(msg);
      return { ok: false, code: 'REEVALUATION_REQUIRED', message: msg };
    }
    setSaveMessage('Đang lưu...');
    const res = await repo.save(
      { catalogRevision, inventorySnapshot, selections, asOfDate },
      { expectedRevision: sessionRevisionRef.current }
    );
    if (res.ok) {
      sessionRevisionRef.current = res.value.revision;
      setSessionRevision(res.value.revision);
      isDirtyRef.current = false;
      setSaveMessage(`Đã lưu thành công bản #${res.value.revision} lúc ${new Date(res.value.savedAt).toLocaleTimeString()}`);
      return { ok: true, message: 'Saved' };
    } else {
      const errMsg = `Lỗi khi lưu phiên: ${res.message} (${res.code})`;
      setSaveError(errMsg);
      setSaveMessage('');
      return { ok: false, code: res.code, message: res.message };
    }
  };

  const handleResolveReevaluation = async () => {
    setSaveError(null);
    const res = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate,
      exposure: currentExposure,
    });

    if (!res.canMigrate) {
      const errDetail = res.ineligibleSelections.map(s => s.message).join('; ') || res.allocationErrors.join('; ');
      setSaveError(`Không thể rà soát: ${errDetail}`);
      return;
    }

    if (res.adjustedSelections.length > 0) {
      setSelections(res.adjustedSelections);
    }
    setNeedsReevaluation(false);
    setSaveMessage('Đang lưu phiên đã rà soát...');

    const saveRes = await repo.save(
      { catalogRevision, inventorySnapshot, selections: res.adjustedSelections, asOfDate },
      { expectedRevision: sessionRevisionRef.current }
    );
    if (saveRes.ok) {
      sessionRevisionRef.current = saveRes.value.revision;
      setSessionRevision(saveRes.value.revision);
      isDirtyRef.current = false;
      setSaveMessage(`Đã rà soát và lưu thành công bản #${saveRes.value.revision}`);
    } else {
      setSaveError(`Lỗi khi lưu phiên sau rà soát: ${saveRes.message}`);
    }
  };

  const handleExportSession = async () => {
    setSaveError(null);
    const res = await repo.exportJson();
    if (!res.ok) {
      setSaveError(`Không thể xuất file: ${res.message} (${res.code})`);
      return;
    }
    const blob = new Blob([res.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar-master-chef-session-rev${sessionRevision ?? 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSaveMessage('Đã xuất tệp sao lưu JSON.');
  };

  const handleImportSession = async (text: string): Promise<{ ok: boolean; message?: string }> => {
    setSaveError(null);

    const validateBeforeWrite = (envelope: { selections: MenuSelection[] }) => {
      const eligible = getEligibleRecipes(catalog.recipes, currentExposure);
      const eligibleSet = new Set(eligible.map(r => r.id));
      const ineligible = envelope.selections.filter(s => !eligibleSet.has(s.recipeId));
      if (ineligible.length > 0) {
        return {
          ok: false,
          code: 'IMPORT_INVALID' as const,
          message: `Bản sao lưu chứa món (${ineligible.map(s => s.recipeId).join(', ')}) không đủ điều kiện cho môi trường ${currentExposure}.`,
        };
      }
      return { ok: true };
    };

    let res = await repo.importJson(text, {
      catalogRevision,
      confirmReplace: false,
      expectedRevision: sessionRevisionRef.current,
      validateBeforeWrite,
    });
    if (!res.ok && res.code === 'CONFIRMATION_REQUIRED') {
      const confirmed = window.confirm('Dữ liệu phiên hiện tại sẽ bị thay thế bởi bản sao lưu. Bạn có muốn tiếp tục?');
      if (!confirmed) return { ok: false, message: 'Người dùng hủy thao tác nhập' };
      res = await repo.importJson(text, {
        catalogRevision,
        confirmReplace: true,
        expectedRevision: sessionRevisionRef.current,
        validateBeforeWrite,
      });
    }
    if (!res.ok) {
      const errMsg = `Không thể nhập tệp: ${res.message} (${res.code})`;
      setSaveError(errMsg);
      return { ok: false, message: errMsg };
    }

    setInventorySnapshot(res.value.inventorySnapshot);
    setSelections(res.value.selections);
    if (res.value.asOfDate) {
      setAsOfDate(res.value.asOfDate);
    }
    setSessionRevision(res.value.revision);
    sessionRevisionRef.current = res.value.revision;
    setNeedsReevaluation(false);
    isDirtyRef.current = false;
    setSaveMessage(`Đã khôi phục thành công phiên bản #${res.value.revision}`);
    return { ok: true, message: 'Nhập thành công' };
  };

  // Autosave có debounce 500ms, không dựa vào sessionRevision trong dependencies để chống vòng lặp vô hạn
  useEffect(() => {
    if (isInitializingRef.current) return;
    if (!isDirtyRef.current) return;
    if (needsReevaluation) return;

    const timer = setTimeout(async () => {
      if (saveInFlightRef.current) return;
      saveInFlightRef.current = true;
      try {
        const expectedRevision = sessionRevisionRef.current;
        const res = await repo.save(
          { catalogRevision, inventorySnapshot, selections, asOfDate },
          { expectedRevision }
        );
        if (res.ok) {
          sessionRevisionRef.current = res.value.revision;
          setSessionRevision(res.value.revision);
          isDirtyRef.current = false;
          setSaveError(null);
        } else {
          setSaveError(res.message);
        }
      } catch {
        setSaveError('Lỗi hệ thống khi lưu');
      } finally {
        saveInFlightRef.current = false;
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [inventorySnapshot, selections, asOfDate, catalogRevision, needsReevaluation, repo]);
  
  const [currentSnapshotId, setCurrentSnapshotId] = useState<string>('snapshot-live-derived');

  // Derive live allocation & purchase plan from active selections + pantry so direct sidebar navigation, reload, or catalog revocation stays fail-closed and synchronized
  const derivedAllocationBundle = React.useMemo(() => {
    if (!asOfDate || selections.length === 0) {
      return { allocation: null as AllocationResult | null, plan: null as PurchasePlan | null };
    }
    const allocRes = allocateMenu({
      catalog,
      selections,
      inventorySnapshot,
      snapshotId: currentSnapshotId,
      asOfDate,
    });
    if (!allocRes.ok) {
      return { allocation: null as AllocationResult | null, plan: null as PurchasePlan | null };
    }
    const planRes = aggregateShopping({
      allocation: allocRes.value,
      ingredients: catalog.ingredients,
      sources: catalog.sources,
      reviewedPacks: [],
      eligibleSelectionIds: selections.map(s => s.selectionId),
    });
    return {
      allocation: allocRes.value,
      plan: planRes.ok ? planRes.value : null,
    };
  }, [catalog, selections, inventorySnapshot, asOfDate, currentSnapshotId]);

  const effectiveAllocation = derivedAllocationBundle.allocation;
  const effectivePurchasePlan = derivedAllocationBundle.plan;

  const handleSelectRecipeForMenu = (recipeId: string) => {
    const eligible = getEligibleRecipes(catalog.recipes, currentExposure);
    const r = eligible.find(rc => rc.id === recipeId);
    if (!r) {
      console.warn(`Recipe ${recipeId} is not eligible for current environment`);
      return;
    }
    const newSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: `sel-${Math.random().toString(36).substring(2, 8)}`,
      recipeId: r.id,
      servings: r.baseServings,
    };
    handleSetSelections(prev => [...prev, newSel]);
    navigate(APP_PATHS.menu);
  };

  const navItems = [
    { id: 'home', path: APP_PATHS.home, icon: Bot, label: 'Trợ Lý Nấu Ăn', shortLabel: 'Trợ Lý' },
    { id: 'menu', path: APP_PATHS.menu, icon: CalendarDays, label: 'Thực Đơn & Kho', shortLabel: 'Thực Đơn' },
    { id: 'recommend', path: APP_PATHS.recommend, icon: Search, label: 'Gợi Ý Nâng Cao', shortLabel: 'Tìm Kiếm' },
    { id: 'checklist', path: APP_PATHS.checklist, icon: ListChecks, label: 'Mua Sắm & Nấu', shortLabel: 'Mua & Nấu' },
    { id: 'wiki', path: APP_PATHS.wiki, icon: BookOpen, label: 'Từ Điển Món Ăn', shortLabel: 'Từ Điển' },
  ] as const;

  const routeTitle =
    activeTab === 'home' ? 'Trợ lý nấu ăn' :
    activeTab === 'menu' ? 'Thực đơn và kho nguyên liệu' :
    activeTab === 'recommend' ? 'Gợi ý món ăn' :
    activeTab === 'checklist' ? 'Mua sắm và nấu nướng' :
    activeTab === 'wiki' ? (route.id === 'wiki-detail' ? 'Chi tiết công thức' : 'Từ điển món ăn') :
    activeTab === 'research' ? 'Phòng nghiên cứu món ăn' :
    activeTab === 'editorial' ? 'Quản trị xuất bản' :
    'Không tìm thấy trang';

  const detailRecipe = route.id === 'wiki-detail'
    ? getEligibleRecipes(catalog.recipes, currentExposure).find(recipe => recipe.id === route.params.id) ?? null
    : null;

  const routeNotFound = route.id === 'not-found' || (route.id === 'wiki-detail' && detailRecipe === null);

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-background text-foreground font-sans overflow-hidden">
      {/* SIDEBAR (Desktop) */}
      <aside className="w-64 bg-card border-r border-border flex-col items-stretch p-4 hidden md:flex shrink-0 z-10 relative">
        <button
          type="button"
          onClick={() => navigate(APP_PATHS.home)}
          className="flex items-center gap-3 px-2 mb-10 mt-2 cursor-pointer hover:opacity-80 transition-opacity text-left"
          aria-label="Về trang chủ"
        >
          <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-sm">
            <ChefHat size={28} />
          </div>
          <div>
            <h1 className="font-serif text-xl font-medium leading-none text-foreground tracking-wide">Solar Master</h1>
            <p className="text-[11px] text-primary font-bold tracking-widest uppercase mt-1">Chef Assistant</p>
          </div>
        </button>

        <nav className="flex-1 space-y-2" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm group relative overflow-hidden",
                  isActive 
                    ? "bg-secondary text-secondary-foreground" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="desktopActiveTab"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" 
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon size={20} className={cn("transition-transform duration-300", isActive ? "scale-110 text-primary" : "group-hover:scale-110")} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-4 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => navigate(APP_PATHS.editorial)}
            aria-current={activeTab === 'editorial' ? 'page' : undefined}
            className={cn(
              'w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors',
              activeTab === 'editorial'
                ? 'bg-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <ShieldCheck size={16} className="text-primary" />
            <span>Quản trị xuất bản</span>
          </button>
        </div>
      </aside>
      
      {/* MAIN CONTENT */}
      <main ref={mainRef} className="flex-1 relative overflow-y-auto bg-background">
        <h1 id="app-route-heading" tabIndex={-1} className="sr-only">{routeTitle}</h1>
        {isInitializing ? (
          <div className="h-full flex items-center justify-center">Đang tải dữ liệu...</div>
        ) : routeNotFound ? (
          <NotFoundPage
            onHome={() => navigate(APP_PATHS.home)}
            title={route.id === 'wiki-detail' ? 'Công thức chưa sẵn sàng' : undefined}
            message={route.id === 'wiki-detail'
              ? 'Công thức này không có trong danh mục public đã được phép hiển thị.'
              : undefined}
          />
        ) : route.id === 'wiki-detail' && detailRecipe ? (
          <motion.div key={route.canonicalPath} {...pageTransition} className="h-full">
            <RecipeRouteDetail
              recipe={detailRecipe}
              ingredients={catalog.ingredients}
              sources={catalog.sources}
              onAddToMenu={handleSelectRecipeForMenu}
            />
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
            <motion.div key="home" {...pageTransition} className="h-full">
              <ChefChatAssistant
                catalog={catalog}
                onSelectRecipeForMenu={handleSelectRecipeForMenu}
              />
            </motion.div>
          )}
          {activeTab === 'menu' && (
            <motion.div key="menu" {...pageTransition} className="h-full">
              <MenuPage
                catalog={catalog}
                catalogRevision={catalogRevision}
                lots={inventorySnapshot}
                setLots={handleSetInventorySnapshot}
                selections={selections}
                setSelections={handleSetSelections}
                asOfDate={asOfDate}
                setAsOfDate={handleSetAsOfDate}
                needsReevaluation={needsReevaluation}
                onResolveReevaluation={handleResolveReevaluation}
                onSaveSession={handleExplicitSave}
                onExportSession={handleExportSession}
                onImportSession={handleImportSession}
                storageError={saveError || ''}
                storageMessage={saveMessage}
                onNavigateToChecklist={(alloc) => {
                  setCurrentSnapshotId(alloc.snapshotId);
                  navigate(APP_PATHS.checklist);
                }}
              />
            </motion.div>
          )}
          {activeTab === 'recommend' && (
            <motion.div key="recommend" {...pageTransition} className="h-full">
              <RecommendPage
                catalog={catalog}
                inventorySnapshot={inventorySnapshot}
                asOfDate={asOfDate}
                onSelectRecipeForMenu={handleSelectRecipeForMenu}
                exposure={currentExposure}
              />
            </motion.div>
          )}
          {activeTab === 'checklist' && (
            <motion.div key="checklist" {...pageTransition} className="h-full">
              <ChecklistPage
                key={`checklist-${route.shareCode ?? 'local'}`}
                allocation={effectiveAllocation}
                purchasePlan={effectivePurchasePlan}
                selections={selections}
                recipes={catalog.recipes}
                ingredients={catalog.ingredients}
                asOfDate={asOfDate}
                annotations={stepAnnotations}
                onNavigateToMenu={() => navigate(APP_PATHS.menu)}
              />
            </motion.div>
          )}
          {activeTab === 'wiki' && (
            <motion.div key="wiki" {...pageTransition} className="h-full">
              <WikiPage
                recipes={catalog.recipes}
                ingredients={catalog.ingredients}
                sources={catalog.sources}
                onSelectRecipeForMenu={handleSelectRecipeForMenu}
              />
            </motion.div>
          )}
          {activeTab === 'research' && (
            <motion.div key="research" {...pageTransition} className="h-full">
              <ResearchLabPage />
            </motion.div>
          )}
          {activeTab === 'editorial' && (
            <motion.div key="editorial" {...pageTransition} className="h-full">
              <EditorialStudioPage onCatalogChanged={refreshCatalog} />
            </motion.div>
          )}
          </AnimatePresence>
        )}
      </main>

      {/* BOTTOM NAV (Mobile) */}
      <nav className="md:hidden flex-none bg-card border-t border-border flex justify-around items-center px-1 py-1 pb-[max(env(safe-area-inset-bottom),0.5rem)] z-50 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] relative" aria-label="Điều hướng di động">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center w-[20%] pt-3 pb-2 transition-colors duration-300",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="mobileNavIndicator" 
                  className="absolute top-0 w-8 h-[3px] bg-primary rounded-b-full" 
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <motion.div animate={isActive ? { y: -2 } : { y: 0 }} transition={{ duration: 0.2 }}>
                <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </motion.div>
              <span className={cn(
                "text-[10px] mt-1 font-bold transition-all duration-300 text-center whitespace-nowrap", 
                isActive ? "opacity-100" : "opacity-0 h-0 overflow-hidden m-0"
              )}>
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

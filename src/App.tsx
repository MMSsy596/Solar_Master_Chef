import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, CalendarDays, Search, ListChecks, BookOpen, ChefHat } from 'lucide-react';
import { cn } from './lib/utils';
import { defaultCatalogBundle, defaultCatalogRevision } from './data/defaultCatalog';
import { getEligibleRecipes } from './domain/recipeEligibility';
import type { AllocationResult, InventoryLot, MenuSelection } from './domain/types';
import type { PurchasePlan } from './domain/shopping';
import { MenuPage } from './pages/Menu';
import { RecommendPage } from './features/recommend/RecommendPage';
import { ChecklistPage } from './features/checklist/ChecklistPage';
import { WikiPage } from './features/wiki/WikiPage';
import { ChefChatAssistant } from './features/chat/ChefChatAssistant';
import { createSessionRepository } from './repositories/session';
import './style.css';

const pageTransition = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -15 },
  transition: { duration: 0.3, ease: "easeOut" as const }
};

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'menu' | 'recommend' | 'checklist' | 'wiki'>('home');

  const catalog = defaultCatalogBundle;
  const catalogRevision = defaultCatalogRevision;
  const repo = React.useMemo(() => createSessionRepository(), []);

  const [isInitializing, setIsInitializing] = useState(true);
  const [inventorySnapshot, setInventorySnapshot] = useState<InventoryLot[]>([]);
  const [selections, setSelections] = useState<MenuSelection[]>([]);
  const [asOfDate, setAsOfDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [sessionRevision, setSessionRevision] = useState<number | null>(null);
  const [needsReevaluation, setNeedsReevaluation] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [saveMessage, setSaveMessage] = useState<string>('');

  const fetchSession = async () => {
    const result = await repo.load(catalogRevision);
    if (result.ok && result.value.session) {
      setInventorySnapshot(result.value.session.inventorySnapshot);
      setSelections(result.value.session.selections);
      setSessionRevision(result.value.session.revision);
      setNeedsReevaluation(result.value.needsReevaluation);
    } else {
      // Phase 3: Do not seed fixture data on production. For now, empty arrays.
      setInventorySnapshot([]);
      setSelections([]);
      setSessionRevision(null);
    }
    setIsInitializing(false);
  };

  useEffect(() => {
    fetchSession();
  }, [repo, catalogRevision]);

  const handleExplicitSave = async () => {
    setSaveError(null);
    setSaveMessage('Đang lưu...');
    const res = await repo.save(
      { catalogRevision, inventorySnapshot, selections },
      { expectedRevision: sessionRevision }
    );
    if (res.ok) {
      setSessionRevision(res.value.revision);
      setSaveMessage(`Đã lưu thành công bản #${res.value.revision} lúc ${new Date(res.value.savedAt).toLocaleTimeString()}`);
    } else {
      setSaveError(`Lỗi khi lưu phiên: ${res.message} (${res.code})`);
      setSaveMessage('');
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

  const handleImportSession = async (text: string) => {
    setSaveError(null);
    let res = await repo.importJson(text, { catalogRevision, confirmReplace: false, expectedRevision: sessionRevision });
    if (!res.ok && res.code === 'CONFIRMATION_REQUIRED') {
      const confirmed = window.confirm('Dữ liệu phiên hiện tại sẽ bị thay thế bởi bản sao lưu. Bạn có muốn tiếp tục?');
      if (!confirmed) return;
      res = await repo.importJson(text, { catalogRevision, confirmReplace: true, expectedRevision: sessionRevision });
    }
    if (!res.ok) {
      setSaveError(`Không thể nhập tệp: ${res.message} (${res.code})`);
      return;
    }
    setInventorySnapshot(res.value.inventorySnapshot);
    setSelections(res.value.selections);
    setSessionRevision(res.value.revision);
    setNeedsReevaluation(false); // Reset reevaluation on successful import of matching catalog
    setSaveMessage(`Đã khôi phục thành công phiên bản #${res.value.revision}`);
  };

  useEffect(() => {
    if (isInitializing) return;
    if (needsReevaluation) return; // Do not overwrite under a different catalog revision until user reevaluates
    
    repo.save(
      { catalogRevision, inventorySnapshot, selections },
      { expectedRevision: sessionRevision }
    ).then(res => {
      if (res.ok) {
        setSessionRevision(res.value.revision);
        setSaveError(null);
      } else {
        setSaveError(res.message);
      }
    }).catch(e => setSaveError('Lỗi hệ thống khi lưu'));
  }, [inventorySnapshot, selections, catalogRevision, repo, isInitializing, sessionRevision, needsReevaluation]);
  
  const [currentAllocation, setCurrentAllocation] = useState<AllocationResult | null>(null);
  const [currentPurchasePlan, setCurrentPurchasePlan] = useState<PurchasePlan | null>(null);

  const handleSelectRecipeForMenu = (recipeId: string) => {
    const eligible = getEligibleRecipes(catalog.recipes);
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
    setSelections(prev => [...prev, newSel]);
    setActiveTab('menu');
  };

  const navItems = [
    { id: 'home', icon: Bot, label: 'Trợ Lý Nấu Ăn', shortLabel: 'Trợ Lý' },
    { id: 'menu', icon: CalendarDays, label: 'Thực Đơn & Kho', shortLabel: 'Thực Đơn' },
    { id: 'recommend', icon: Search, label: 'Gợi Ý Nâng Cao', shortLabel: 'Tìm Kiếm' },
    { id: 'checklist', icon: ListChecks, label: 'Mua Sắm & Nấu', shortLabel: 'Mua & Nấu' },
    { id: 'wiki', icon: BookOpen, label: 'Từ Điển Món Ăn', shortLabel: 'Từ Điển' },
  ] as const;

  if (isInitializing) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-background text-foreground font-sans overflow-hidden">
      {/* SIDEBAR (Desktop) */}
      <aside className="w-64 bg-card border-r border-border flex-col items-stretch p-4 hidden md:flex shrink-0 z-10 relative">
        <div className="flex items-center gap-3 px-2 mb-10 mt-2 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-sm">
            <ChefHat size={28} />
          </div>
          <div>
            <h1 className="font-serif text-xl font-medium leading-none text-foreground tracking-wide">Solar Master</h1>
            <p className="text-[11px] text-primary font-bold tracking-widest uppercase mt-1">Chef Assistant</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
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
      </aside>
      
      {/* MAIN CONTENT */}
      <main className="flex-1 relative overflow-y-auto bg-background">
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
                setLots={setInventorySnapshot}
                selections={selections}
                setSelections={setSelections}
                asOfDate={asOfDate}
                setAsOfDate={setAsOfDate}
                needsReevaluation={needsReevaluation}
                onResolveReevaluation={() => setNeedsReevaluation(false)}
                onSaveSession={handleExplicitSave}
                onExportSession={handleExportSession}
                onImportSession={handleImportSession}
                storageError={saveError || ''}
                storageMessage={saveMessage}
                onNavigateToChecklist={(alloc, plan) => {
                  setCurrentAllocation(alloc);
                  if (plan) setCurrentPurchasePlan(plan);
                  setActiveTab('checklist');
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
              />
            </motion.div>
          )}
          {activeTab === 'checklist' && (
            <motion.div key="checklist" {...pageTransition} className="h-full">
              <ChecklistPage
                allocation={currentAllocation}
                purchasePlan={currentPurchasePlan}
                selections={selections}
                recipes={catalog.recipes}
                ingredients={catalog.ingredients}
                asOfDate={asOfDate}
                onNavigateToMenu={() => setActiveTab('menu')}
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
        </AnimatePresence>
      </main>

      {/* BOTTOM NAV (Mobile) */}
      <nav className="md:hidden flex-none bg-card border-t border-border flex justify-around items-center px-1 py-1 pb-[max(env(safe-area-inset-bottom),0.5rem)] z-50 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] relative">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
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

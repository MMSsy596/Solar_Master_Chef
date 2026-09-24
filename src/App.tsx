import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, CalendarDays, Search, ListChecks, BookOpen, ChefHat } from 'lucide-react';
import { cn } from './lib/utils';
import { defaultCatalogBundle } from './data/defaultCatalog';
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
  const catalogRevision = React.useMemo(() => `rev-${catalog.recipes.length}-${catalog.ingredients.length}`, [catalog]);
  const repo = React.useMemo(() => createSessionRepository(), []);

  const [isInitializing, setIsInitializing] = useState(true);
  const [inventorySnapshot, setInventorySnapshot] = useState<InventoryLot[]>([]);
  const [selections, setSelections] = useState<MenuSelection[]>([]);
  const [asOfDate, setAsOfDate] = useState<string>(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    async function loadData() {
      const result = await repo.load(catalogRevision);
      if (result.ok && result.value.session) {
        setInventorySnapshot(result.value.session.inventorySnapshot);
        setSelections(result.value.session.selections);
      } else {
        setInventorySnapshot([
          { schemaVersion: 1, id: 'lot-default-egg', ingredientId: 'egg-chicken-raw', form: 'raw-whole-in-shell-size-unspecified', stock: { kind: 'known', quantity: { value: 6, unit: 'piece' } }, safetyStatus: 'safe' },
          { schemaVersion: 1, id: 'lot-default-tomato', ingredientId: 'tomato-fresh-raw', form: 'raw-fresh-whole', stock: { kind: 'known', quantity: { value: 500, unit: 'g' } }, safetyStatus: 'safe' },
          { schemaVersion: 1, id: 'lot-default-rice', ingredientId: 'rice-regular-dry', form: 'dry-milled-grain', stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, safetyStatus: 'safe' },
        ]);
        setSelections([
          { schemaVersion: 1, selectionId: 'sel-default-dish', recipeId: 'fixture-egg-tomato', servings: 4 },
        ]);
      }
      setIsInitializing(false);
    }
    loadData();
  }, [repo, catalogRevision]);

  useEffect(() => {
    if (isInitializing) return;
    repo.save({ catalogRevision, inventorySnapshot, selections }).catch(e => console.error('Failed to save session', e));
  }, [inventorySnapshot, selections, catalogRevision, repo, isInitializing]);
  const [currentAllocation, setCurrentAllocation] = useState<AllocationResult | null>(null);
  const [currentPurchasePlan, setCurrentPurchasePlan] = useState<PurchasePlan | null>(null);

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

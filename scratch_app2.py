import re

with open('d:/project/Solar_Master_Chef/src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix easeOut
content = content.replace('ease: "easeOut"', 'ease: "easeOut" as const')

# Fix MenuPage Props
content = re.sub(
    r'<MenuPage[^>]+/>',
    '''<MenuPage
                catalog={catalog}
                catalogRevision={catalogRevision}
                initialLots={inventorySnapshot}
                initialSelections={selections}
                initialAsOfDate={asOfDate}
                onNavigateToChecklist={(alloc, plan) => {
                  setCurrentAllocation(alloc);
                  if (plan) setCurrentPurchasePlan(plan);
                  setActiveTab('checklist');
                }}
              />''',
    content
)

# Fix ChecklistPage Props
content = re.sub(
    r'<ChecklistPage[^>]+/>',
    '''<ChecklistPage
                allocation={currentAllocation}
                purchasePlan={currentPurchasePlan}
                selections={selections}
                recipes={catalog.recipes}
                ingredients={catalog.ingredients}
                asOfDate={asOfDate}
                onNavigateToMenu={() => setActiveTab('menu')}
              />''',
    content
)

# Fix WikiPage Props
content = re.sub(
    r'<WikiPage[^>]+/>',
    '''<WikiPage
                recipes={catalog.recipes}
                ingredients={catalog.ingredients}
                sources={catalog.sources}
                onSelectRecipeForMenu={handleSelectRecipeForMenu}
              />''',
    content
)

with open('d:/project/Solar_Master_Chef/src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Fixed App.tsx")

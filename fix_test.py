import re

with open("tests/pages/menu.test.tsx", "r", encoding="utf-8") as f:
    content = f.read()

wrapper = """
  const TestMenuPageWrapper = (props: any) => {
    const [lots, setLots] = React.useState(props.initialLots || []);
    const [selections, setSelections] = React.useState(props.initialSelections || []);
    const [asOfDate, setAsOfDate] = React.useState(props.initialAsOfDate || '2026-09-21');
    return <MenuPage 
      catalog={props.catalog} 
      catalogRevision={props.catalogRevision} 
      lots={lots} setLots={setLots} 
      selections={selections} setSelections={setSelections} 
      asOfDate={asOfDate} setAsOfDate={setAsOfDate}
      onNavigateToChecklist={() => {}}
    />;
  };
"""

content = content.replace("describe('T12 - MenuPage component', () => {", "import React from 'react';\n\ndescribe('T12 - MenuPage component', () => {\n" + wrapper)
content = content.replace("<MenuPage", "<TestMenuPageWrapper")
content = content.replace("</MenuPage>", "</TestMenuPageWrapper>")

with open("tests/pages/menu.test.tsx", "w", encoding="utf-8") as f:
    f.write(content)

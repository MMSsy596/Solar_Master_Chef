def get_props(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    import re
    match = re.search(r'export interface \w+Props \{([^}]+)\}', content)
    if match:
        print(f"--- {filepath} ---")
        print(match.group(1).strip())

get_props('d:/project/Solar_Master_Chef/src/pages/Menu.tsx')
get_props('d:/project/Solar_Master_Chef/src/features/wiki/WikiPage.tsx')
get_props('d:/project/Solar_Master_Chef/src/features/checklist/ChecklistPage.tsx')

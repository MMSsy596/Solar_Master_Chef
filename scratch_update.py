import re

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Define some generic regex replacements for buttons
    # 1. Primary buttons (addLot, etc. containing color: '#fff' and background blue)
    content = re.sub(r'style={{[^}]*background:\s*\'#3182ce\'[^}]*color:\s*\'#fff\'[^}]*}}', 'className=\"btn btn-primary btn-sm\"', content)
    # 2. Ghost buttons for deletion (✕)
    content = re.sub(r'style={{[^}]*background:\s*\'transparent\'[^}]*color:\s*\'#e53e3e\'[^}]*}}', 'className=\"btn btn-ghost\"', content)
    # 3. Outline buttons
    content = re.sub(r'style={{[^}]*background:\s*\'#edf2f7\'[^}]*border:\s*\'1px solid #cbd5e0\'[^}]*}}', 'className=\"btn btn-outline btn-sm\"', content)
    # 4. Success buttons (Thêm vào thực đơn)
    content = re.sub(r'style={{[^}]*background:\s*\'#38a169\'[^}]*color:\s*\'#fff\'[^}]*}}', 'className=\"btn btn-secondary btn-sm\"', content)
    # 5. Warning buttons (Làm ít lại)
    content = re.sub(r'style={{[^}]*background:\s*\'#dd6b20\'[^}]*color:\s*\'#fff\'[^}]*}}', 'className=\"btn btn-primary btn-sm\"', content)
    
    # Text Inputs and Selects
    content = re.sub(r'<input\s+id=\{dateInputId\}\s+type=\"date\"\s+value=\{asOfDate\}\s+onChange=\{([^}]+)\}\s+style=\{\{[^}]+\}\}\s*/>', r'<input id={dateInputId} type="date" value={asOfDate} onChange={\1} className="form-control" />', content)
    
    # General inputs and selects with some padding and border
    content = re.sub(r'style=\{\{[^}]*padding:\s*\'0\.[24]rem[^\']*\'[^}]*border:\s*\'1px solid #[a-f0-9]+\'[^}]*\}\}', 'className=\"form-control\"', content)

    # Radios
    content = re.sub(r'<input([^>]+type=\"radio\"[^>]+)/>', r'<input\1 className="form-checkbox" />', content)

    # Clean up duplicated classNames if any
    content = re.sub(r'className=\"([^\"]+)\"\s+className=\"([^\"]+)\"', r'className="\1 \2"', content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

update_file('d:/project/Solar_Master_Chef/src/pages/Menu.tsx')
print("Updated Menu.tsx")

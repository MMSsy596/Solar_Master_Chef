import re
import glob

def refactor_ui(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Buttons
    # Primary button #3182ce
    content = re.sub(r'style=\{\{[^}]*background:\s*\'#3182ce\'[^}]*color:\s*\'#fff\'[^}]*\}\}', 'className="btn btn-primary"', content)
    # Secondary button #38a169
    content = re.sub(r'style=\{\{[^}]*background:\s*\'#38a169\'[^}]*color:\s*\'#fff\'[^}]*\}\}', 'className="btn btn-secondary"', content)
    # Danger button #e53e3e (or red text)
    content = re.sub(r'style=\{\{[^}]*color:\s*\'#e53e3e\'[^}]*cursor:\s*\'pointer\'[^}]*\}\}', 'className="btn btn-ghost"', content)
    # Default outline button #e2e8f0 or #edf2f7
    content = re.sub(r'style=\{\{[^}]*background:\s*\'#(e2e8f0|edf2f7)\'[^}]*\}\}', 'className="btn btn-outline btn-sm"', content)
    # Orange button #dd6b20
    content = re.sub(r'style=\{\{[^}]*background:\s*\'#dd6b20\'[^}]*color:\s*\'#fff\'[^}]*\}\}', 'className="btn btn-primary"', content)
    # White background buttons with blue border
    content = re.sub(r'style=\{\{[^}]*border:\s*\'1px solid #3182ce\'[^}]*color:\s*\'#3182ce\'[^}]*\}\}', 'className="btn btn-outline"', content)

    # Inputs and Selects
    content = re.sub(r'style=\{\{[^}]*border:\s*\'1px solid #cbd5e0\'[^}]*\}\}', 'className="form-control"', content)
    content = re.sub(r'style=\{\{[^}]*border:\s*\'1px solid #e2e8f0\'[^}]*\}\}', 'className="form-control"', content)
    
    # Textareas
    content = re.sub(r'<textarea\s+([^>]*)style=\{\{[^}]+\}\}', r'<textarea \1className="form-control"', content)

    # Radios and Checkboxes
    content = re.sub(r'<input\s+type=\"(radio|checkbox)\"\s+([^>]*?)(/>|>)', r'<input type="\1" className="form-checkbox" \2\3', content)

    # Labels
    content = re.sub(r'style=\{\{ display: \'block\', fontSize: \'0\.[0-9]+rem\', fontWeight: 600, color: \'#4a5568\', marginBottom: \'0.25rem\' \}\}', 'className="form-label"', content)

    # Clean up duplicated classNames if any
    content = re.sub(r'className=\"([^\"]+)\"\s+className=\"([^\"]+)\"', r'className="\1 \2"', content)
    content = re.sub(r'className=\"([^\"]+)\"\s+className=\"([^\"]+)\"', r'className="\1 \2"', content) # Run twice in case of 3

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

files = glob.glob('d:/project/Solar_Master_Chef/src/**/*.tsx', recursive=True)
for f in files:
    refactor_ui(f)
print("Updated all TSX files")

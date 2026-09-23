import re

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Input field
    content = content.replace('className="chef-input-field"', 'className="form-control chef-input-field"')
    # Send button
    content = content.replace('className="btn-primary chef-send-btn"', 'className="btn btn-primary chef-send-btn"')
    # Chip buttons
    content = content.replace('className="chef-chip-btn"', 'className="btn btn-outline btn-sm chef-chip-btn"')
    # Action buttons
    content = content.replace('className={`btn-action-sm ${', 'className={`btn btn-secondary btn-sm ${')

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

update_file('d:/project/Solar_Master_Chef/src/features/chat/ChefChatAssistant.tsx')
print("Updated ChefChatAssistant.tsx")

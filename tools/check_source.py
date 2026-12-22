"""Check the source-only publication boundary and component round trip."""
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
config = json.loads((ROOT / 'components.json').read_bytes())
latest = json.loads((ROOT / 'latest.json').read_bytes())
assert latest['version'] == config['version']
expected = []
expected_empty = []
expected_added = []
expected_v18 = []
expected_shop = []
expected_tactical = []
tactical_ids = ['d5e20240-6d61-4700-9a11-7e5e20240002', '858ce202-1a43-4227-9412-4c26000af329', '858ce202-1a43-4227-9412-4c26000af320', '858ce202-1a43-4227-9412-4c26000af321', '858ce202-1a43-4227-9412-4c26000af350']
shop_ids = {'b63c4ec0-2024-4d20-b630-000000000012', 'a1b2c3d4-7072-4772-8005-202400000005', 'b63c4ec0-2024-4d20-b630-000000000011'}
ids = set()
for group, kind in [('scripts', 'script'), ('regexes', 'regex')]:
    for item in config[group]:
        assert item['id'] not in ids
        ids.add(item['id'])
        path = item['source']
        assert path.startswith('src/' + group + '/') and '..' not in path and '\\' not in path
        text = (ROOT / path).read_text(encoding='utf-8')
        assert '\ufffd' not in text, path
        if kind == 'script':
            assert text.strip(), path
            result = subprocess.run(['node', '--input-type=module', '--check'], input=text, text=True, encoding='utf-8', capture_output=True)
            assert result.returncode == 0, path + ': ' + result.stderr
        if item['id'] in tactical_ids or item['id'] in shop_ids or item['id'].startswith(('a1b2c3d4-7072-4772-8002-', 'a1b2c3d4-7072-4772-8003-', 'a1b2c3d4-7072-4772-8004-', 'b63c4ec0-2024-4d20-b630-')):
            (expected_tactical if item['id'] in tactical_ids else expected_shop if item['id'] in shop_ids else expected_v18).append({'kind':kind, 'id':item['id'], 'name':item.get('name',item.get('scriptName')), 'path':path,
                                 'template':{k:v for k,v in item.items() if k!='source'}, **({} if text else {'empty':True})})
            continue
        if item['id'] in ['dnd-clean-old-battlecheck', 'dnd-clean-old-battle-map', 'dnd-clean-old-map-marker']:
            assert kind == 'regex' and text == ''
            expected_added.append({k: v for k, v in item.items() if k != 'source'} | {'replaceString': text})
            continue
        dest = expected_empty if kind == 'regex' and text == '' else expected
        dest.append({'kind': kind, 'id': item['id'], 'name': item.get('name', item.get('scriptName')), 'path': path})
assert latest['v18_components'] == expected_v18 and len(expected_v18) == 5
assert latest['shop_components'] == expected_shop and len(expected_shop) == 3
assert latest['tactical_components'] == expected_tactical and len(expected_tactical) == 5
assert latest['components'] == expected
assert latest['empty_regexes'] == expected_empty
assert latest['added_regexes'] == expected_added
assert latest['worldbook_path'] == 'src/worldbook/updates.json'
patches = json.loads((ROOT / latest['worldbook_path']).read_bytes())
assert [p['uid'] for p in patches] == [18, 643316, 781421, 12, 207976, 6, 781420, 2, 781426]
assert all(isinstance(p['previous'], str) and isinstance(p['content'], str) and p['content'].strip() for p in patches)
assert [p['uid'] for p in json.loads((ROOT / latest['worldbook_advancement_path']).read_bytes())] == [781427, 1, 10]
assert latest['worldbook_additions_path'] == 'src/worldbook/长途旅行规则.json'
additions = json.loads((ROOT / latest['worldbook_additions_path']).read_bytes())['entries']
assert list(additions) == ['781430']
assert additions['781430']['content'] == (ROOT / 'src/worldbook/长途旅行规则.txt').read_text(encoding='utf8').strip()
permitted_root = {'.gitignore', 'README.md', 'latest.json', 'components.json'}
for path in ROOT.rglob('*'):
    if not path.is_file() or '.git' in path.relative_to(ROOT).parts:
        continue
    relative = path.relative_to(ROOT)
    assert (len(relative.parts) == 1 and path.name in permitted_root) or relative.parts[0] in ['src', 'tools', 'tests'], str(relative)
    assert path.suffix.lower() in ['.md', '.json', '.js', '.cjs', '.html', '.txt', '.py', ''] or path.name == '.gitignore', str(relative)
    assert not path.name.startswith('DND-') and not path.name.startswith('.env'), str(relative)
    text = path.read_text(encoding='utf-8')
    assert not re.search(r'(?:github_pat_[A-Za-z0-9_]{30,}|gh[pousr]_[A-Za-z0-9]{25,}|-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----)', text), 'Credential-like content in ' + str(relative)
    if path.suffix == '.json':
        value = json.loads(text)
        assert not (isinstance(value, dict) and (str(value.get('spec', '')).startswith('chara_card') or 'character_book' in value.get('data', {}))), 'Complete card is forbidden: ' + str(relative)
print(f'PASS: {len(config["scripts"])} scripts, {len(config["regexes"])} regex sources; valid syntax, metadata/source mapping, no whole card or credential file.')

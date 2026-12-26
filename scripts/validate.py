"""Validate the public plugin inventory offline. Pass the PR base SHA to check version bumps."""
from pathlib import Path
from urllib.parse import urlsplit
import json
import re
import struct
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
plugins = root / 'plugins'
marketplace = json.loads((root / '.claude-plugin/marketplace.json').read_text())
entries = marketplace['plugins']
names = {p.name for p in plugins.iterdir()}
if len(names) != len(entries) or names != {item['name'] for item in entries}:
    sys.exit('Marketplace names and plugin directories must match one to one.')


def version(number):
    if not re.fullmatch(r'(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)', number):
        sys.exit(f'Expected a release version, got {number!r}')
    return tuple(map(int, number.split('.')))


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root, text=True)


for item in entries:
    app = item['name']
    path = f'plugins/{app}'
    folder = plugins / app

    def check(condition, message):
        if not condition:
            sys.exit(f'{app}: {message}')

    check(re.fullmatch('[a-z][a-z0-9-]*', app) and item['source'] == './' + path, 'incorrect plugin source')
    skills = list((folder / 'skills').glob('*/SKILL.md'))
    check(skills, 'missing skills')
    expected = {'.claude-plugin/plugin.json', '.claude-plugin/icon.png', '.mcp.json', 'README.md'}
    expected.update(str(p.relative_to(folder)) for p in skills)
    check(not folder.is_symlink() and not any(p.is_symlink() for p in folder.rglob('*')), 'symlink in plugin')
    check({str(p.relative_to(folder)) for p in folder.rglob('*') if p.is_file()} == expected, 'unexpected or missing files')

    config = json.loads((folder / '.claude-plugin/plugin.json').read_text())
    check(config['name'] == app and config['icon'] == './.claude-plugin/icon.png', 'invalid identity or icon path')
    icon = (folder / '.claude-plugin/icon.png').read_bytes()
    check(icon[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>II', icon[16:24]) == (180, 180), 'expected a 180x180 PNG')
    site = urlsplit(config['homepage'])
    check(site.scheme == 'https' and site.hostname.split('.')[0] == app, 'incorrect homepage')
    mcp = json.loads((folder / '.mcp.json').read_text())
    check(mcp == {'mcpServers': {app: {'type': 'http', 'url': f'https://app.{site.hostname}/mcp'}}}, 'incorrect MCP endpoint')
    for skill in skills:
        text = skill.read_text()
        check(text.startswith(f'---\nname: {skill.parent.name}\ndescription: '), f'{skill} name or description')
        check(re.search(r'^description: \S[^\n]*\n---\n\n# \S', text, re.M), f'{skill} front matter or heading')
        check(not re.search(r'https?://|^\x60\x60\x60(?:sh|bash)|/plugin install|\.claude/settings', text, re.M), f'{skill} directory rules')

    current = version(config['version'])
    if len(sys.argv) == 2:
        base = sys.argv[1]
        check(re.fullmatch('[0-9a-f]{40}', base), 'expected a full comparison commit')
        if git('diff', '--name-only', base, '--', path) and git('ls-tree', base, '--', path):
            previous = json.loads(git('show', f'{base}:{path}/.claude-plugin/plugin.json'))
            check(current > version(previous['version']), 'raise the version for this change')
    print(f"{app} {config['version']} · {len(skills)} skills")

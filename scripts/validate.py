"""Validate the public plugin inventory offline. Pass the full ID of an earlier commit to check version bumps since then."""
from pathlib import Path
import json
import re
import struct
import subprocess
import sys
import zlib

REPOSITORY = 'https://github.com/jagveerllc/connectors'
SITES = {
    'arxtic': 'arxtic.ai',
    'ayrport': 'ayrport.com',
    'biostox': 'biostox.ai',
    'caxadia': 'caxadia.com',
    'chaox': 'chaox.io',
    'xygnal': 'xygnal.ai',
}

root = Path(__file__).resolve().parents[1]
plugins = root / 'plugins'
marketplace = json.loads((root / '.claude-plugin/marketplace.json').read_text())
entries = marketplace['plugins']
names = {p.name for p in plugins.iterdir() if p.is_dir()}
if len(names) != len(entries) or not names == {item['name'] for item in entries} == set(SITES):
    sys.exit('Marketplace names, plugin directories and SITES must match one to one.')


def version(number):
    if not isinstance(number, str) or not re.fullmatch(r'(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)', number):
        sys.exit(f'Expected a release version, got {number!r}')
    return tuple(map(int, number.split('.')))


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root, text=True)


def chunks(png):
    """The names of a PNG's parts, in order, with '?' for one that is cut off or damaged."""
    at = 8
    while at < len(png):
        length, name = struct.unpack('>I4s', png[at:at + 8].ljust(8, b'\0'))
        end = at + length + 12
        whole = png[end - 4:end] == struct.pack('>I', zlib.crc32(png[at + 4:end - 4]))
        yield name.decode('latin-1') if whole else '?'
        at = end


# A new branch has no commit before it: GitHub says so with zeros.
base = sys.argv[1] if len(sys.argv) == 2 and set(sys.argv[1]) != {'0'} else None
if base is not None:
    if not re.fullmatch('[0-9a-f]{40}', base):
        sys.exit('Expected a full comparison commit.')
    if subprocess.run(['git', 'cat-file', '-e', base + '^{commit}'], cwd=root, stderr=subprocess.DEVNULL).returncode:
        sys.exit(f'{base} is not in this clone. Fetch the whole history, or compare with another commit.')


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
    missing = {'name', 'version', 'description', 'homepage', 'repository', 'license', 'icon'} - set(config)
    check(not missing, f'plugin.json lacks {", ".join(sorted(missing))}')
    check(config['name'] == app and config['icon'] == './.claude-plugin/icon.png', 'invalid identity or icon path')
    check(config['repository'] == REPOSITORY and config['license'] == 'Apache-2.0', 'incorrect repository or license')
    icon = (folder / '.claude-plugin/icon.png').read_bytes()
    check(icon[:8] == b'\x89PNG\r\n\x1a\n' and icon[16:24] == struct.pack('>II', 180, 180), 'expected a 180x180 PNG')
    check(re.fullmatch('IHDR (PLTE )?(tRNS )?(IDAT )+IEND', ' '.join(chunks(icon))), 'the icon holds more than the picture, or less')
    site = SITES[app]
    links = {
        'homepage': f'https://{site}/',
        'documentationUrl': f'https://{site}/integrations/',
        'supportUrl': f'https://{site}/integrations/#support',
        'privacyPolicyUrl': f'https://{site}/legal/privacy/',
        'termsOfServiceUrl': f'https://{site}/legal/terms/',
    }
    for name, address in links.items():
        check(config.get(name) == address, f'{name} must be {address}')
    check(config.get('author', {}).get('url') == 'https://jagveer.com', 'incorrect author')
    mcp = json.loads((folder / '.mcp.json').read_text())
    check(mcp == {'mcpServers': {app: {'type': 'http', 'url': f'https://app.{site}/mcp'}}}, 'incorrect MCP endpoint')
    for skill in skills:
        text = skill.read_text()
        check(text.startswith(f'---\nname: {skill.parent.name}\ndescription: '), f'{skill} name or description')
        check(re.search(r'^description: \S[^\n]*\n---\n\n# \S', text, re.M), f'{skill} front matter or heading')
        check(not re.search(r'https?://|^\x60\x60\x60(?:sh|bash)|/plugin install|\.claude/settings', text, re.M), f'{skill} directory rules')

    current = version(config['version'])
    manifest = f'{path}/.claude-plugin/plugin.json'
    if base and git('diff', '--name-only', base, '--', path) and git('ls-tree', base, '--', manifest):
        previous = json.loads(git('show', f'{base}:{manifest}'))
        check(current > version(previous['version']), 'raise the version for this change')
    print(f"{app} {config['version']} · {len(skills)} skills")

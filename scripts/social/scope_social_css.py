"""Copy the Social v1 UI package's social.css into the build, scoped so it can't clash with older screens.

Every selector gets the `.sx` ancestor (the social screens' wrapper); `.flaunt__…` classes become `.fx__…`
(the build's own Flaunt.css uses the old names); the package's `.flaunt` window rule is dropped (the build's
panel frame draws the window). `.touch` and `[data-motion]` stay outermost.
Usage: python3 scripts/social/scope_social_css.py <package>/styles/social.css src/panels/Flaunt/social.css
"""
import re, sys

src, out = sys.argv[1], sys.argv[2]
css = open(src).read().replace('flaunt__', 'fx__')

def scope_selector(sel: str) -> str:
    sel = sel.strip()
    if not sel or sel.startswith('@') or sel in ('from', 'to') or re.match(r'^\d+%$', sel):
        return sel
    m = re.match(r'^((?:\.touch|\[data-motion="[a-z]+"\])\s+)(.*)$', sel)
    if m:
        return f'{m.group(1)}.sx {m.group(2)}'
    return f'.sx {sel}'

def walk(text: str) -> str:
    res, i = [], 0
    while i < len(text):
        j = text.find('{', i)
        if j < 0:
            res.append(text[i:]); break
        head = text[i:j]
        # find matching brace
        depth, k = 1, j + 1
        while depth:
            if text[k] == '{': depth += 1
            elif text[k] == '}': depth -= 1
            k += 1
        body = text[j + 1:k - 1]
        comments = re.findall(r'/\*.*?\*/', head, flags=re.S)
        sel = re.sub(r'/\*.*?\*/', '', head, flags=re.S).strip()
        prefix = '\n'.join(comments) + ('\n' if comments else '')
        if sel.startswith('@container') or sel.startswith('@media'):
            res.append(f'{prefix}{sel} {{{walk(body)}}}\n')
        elif sel.startswith('@'):
            res.append(f'{prefix}{sel} {{{body}}}\n')
        elif sel == '.flaunt':
            res.append(prefix)  # the build's panel frame draws the window
        else:
            sels = ', '.join(scope_selector(s) for s in sel.split(','))
            res.append(f'{prefix}{sels} {{{body}}}\n')
        i = k
    return ''.join(res)

header = ('/* GENERATED from the Social v1 UI package (styles/social.css) by scripts/social/scope_social_css.py.\n'
          '   Scoped under .sx; .flaunt__ renamed .fx__. Edit the package file and re-run, or override in social-build.css. */\n')
open(out, 'w').write(header + walk(css))
print('ok', out)

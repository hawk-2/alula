"""Reproduce the Figma token snapshot, DTCG inputs and reference CSS. No dependencies."""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent
TOK = ROOT / 'tokens'
TOK.mkdir(exist_ok=True)

def write_json(path, obj):
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

palette = {}
for family, values in {
    'primary': ['19274a','344b80','627cb8','b0c2f8','e0e7ff'],
    'secondary': ['29243a','514963','827894','c4bbd5','e8e0f4'],
    'tertiary': ['153d35','32675b','62a495','94d6c6','c9f4e9'],
    'neutral': ['141519','1b1e26','292c37','777b89','ededf5','ffffff','f5f6fa','d9dce5'],
    'error': ['421c23','79353e','b85d67','f2a8af','ffdee1'],
}.items():
    palette.update({f'{family}/{i}': '#'+v for i,v in enumerate(values)})
palette.update({'primary/pressed-light':'#283a67','primary/pressed-dark':'#94a8e2'})
semantic_rows = '''primary primary/1 primary/3
on-primary neutral/5 primary/0
secondary secondary/1 secondary/3
on-secondary neutral/5 secondary/0
tertiary tertiary/1 tertiary/3
background neutral/6 neutral/0
surface neutral/5 neutral/1
surface-raised neutral/7 neutral/2
on-surface neutral/0 neutral/4
outline neutral/3 neutral/3
error error/1 error/3
primary-hover primary/0 primary/4
primary-pressed primary/pressed-light primary/pressed-dark
primary-container primary/4 primary/0
on-primary-container primary/0 primary/4
secondary-container secondary/4 secondary/0
on-secondary-container secondary/0 secondary/4
tertiary-container tertiary/4 tertiary/0
on-tertiary-container tertiary/0 tertiary/4
error-container error/4 error/0
on-error-container error/0 error/4
on-surface-muted neutral/2 neutral/4
disabled-container neutral/7 neutral/2
on-disabled neutral/3 neutral/3
focus primary/1 primary/3
selected primary/4 primary/0
on-selected primary/0 primary/4'''
semantic = {f'color/{n}':{'Light':l,'Dark':d} for n,l,d in (r.split() for r in semantic_rows.splitlines())}
dimensions = {f'space/{n}':n for n in [0,4,8,12,16,20,24,32,48,64]}
dimensions.update({f'radius/{n}':n for n in [0,6,8,12,16,24,32,999]})
dimensions.update({'size/control-compact':32,'size/control-standard':40,'size/control-comfortable':48,'stroke/1':1,'stroke/2':2})
component_rows = '''button/filled/background color/primary
button/filled/background-hover color/primary-hover
button/filled/background-pressed color/primary-pressed
button/filled/foreground color/on-primary
button/tonal/background color/primary-container
button/tonal/foreground color/on-primary-container
button/outline/foreground color/primary
button/outline/border color/outline
button/disabled/background color/disabled-container
button/disabled/foreground color/on-disabled
button/focus/border color/focus
button/connected/background color/surface
button/connected/background-selected color/selected
button/connected/foreground-selected color/on-selected
field/background color/surface
field/foreground color/on-surface
field/placeholder color/on-surface-muted
field/border color/outline
field/border-focus color/focus
field/border-error color/error
field/background-disabled color/disabled-container
field/foreground-disabled color/on-disabled
selection/active color/primary
selection/indicator color/on-primary
selection/focus color/focus
surface/card/background color/surface
surface/card/background-raised color/surface-raised'''
component = dict(r.split() for r in component_rows.splitlines())
motion = {f'motion/duration/{k}':{'Standard':v,'Reduced':0} for k,v in [('instant',0),('quick',120),('standard',200),('emphasized',320)]}
motion.update({'motion/easing/standard':{'Standard':'cubic-bezier(0.2, 0, 0, 1)','Reduced':'linear'},'motion/easing/exit':{'Standard':'cubic-bezier(0.4, 0, 1, 1)','Reduced':'linear'}})
assert [len(palette),len(semantic),len(dimensions),len(component),len(motion)]==[30,27,23,27,6]
assert all(t in palette for v in semantic.values() for t in v.values())
assert all(t in semantic for t in component.values())

def css_name(path): return '--al-'+path.replace('/','-')
def alias(path): return '{'+path.replace('/','.')+'}'
def color_value(hexstr): return {'colorSpace':'srgb','components':[round(int(hexstr[i:i+2],16)/255,10) for i in (1,3,5)],'alpha':1,'hex':hexstr}
def nested(values):
    root={}
    for path, entry in values.items():
        parts=path.split('/')
        current=root
        for part in parts[:-1]: current=current.setdefault(part,{})
        if parts[-1] in current: raise ValueError(path)
        current[parts[-1]]=entry
    return root

def typed(typ,val): return {'$type':typ,'$value':val}
def dim_value(n, unit='px'): return {'value':n,'unit':unit}

def easing(s):
    if s=='linear': return [0,0,1,1]
    return [float(x.strip()) for x in re.search(r'\((.*)\)',s).group(1).split(',')]

write_json(TOK/'primitives.tokens.json',nested({k:typed('color',color_value(v)) for k,v in palette.items()}))
write_json(TOK/'dimensions.tokens.json',nested({k:typed('dimension',dim_value(v)) for k,v in dimensions.items()}))
for mode in ['Light','Dark']:
    write_json(TOK/f'semantic.{mode.lower()}.tokens.json',nested({k:typed('color',alias(v[mode])) for k,v in semantic.items()}))
write_json(TOK/'component.tokens.json',nested({k:typed('color',alias(v)) for k,v in component.items()}))
for mode in ['Standard','Reduced']:
    write_json(TOK/f'motion.{mode.lower()}.tokens.json',nested({k:typed('duration',dim_value(v[mode],'ms')) if '/duration/' in k else typed('cubicBezier',easing(v[mode])) for k,v in motion.items()}))

styles=[('Display','Manrope','Bold',48,56,700),('Headline','Manrope','Bold',32,40,700),('Title','Manrope','Bold',24,32,700),('Body','Inter','Regular',14,20,400),('Label','Inter','Regular',12,16,400),('UI / Control label','Inter','Medium',14,20,500),('UI / Supporting text','Inter','Regular',12,16,400),('UI / Section label','Inter','Medium',12,16,500),('UI / Card title','Inter','Bold',18,24,700),('UI / Status title','Inter','Bold',16,24,700)]
write_json(ROOT/'typography.json',{'source':'Figma local text styles (separate from the 113 variables)','styles':[{'name':n,'fontFamily':f,'fontStyle':s,'fontWeight':w,'fontSizePx':z,'lineHeightPx':l,'letterSpacingPercent':0} for n,f,s,z,l,w in styles]})

entries=[]
for path,value in palette.items(): entries.append({'path':path,'collection':'Primitives','type':'color','css':css_name(path),'values':{'Mode 1':value}})
for path,modes in semantic.items(): entries.append({'path':path,'collection':'Semantic colors','type':'color','css':css_name(path),'aliases':modes})
for path,value in dimensions.items(): entries.append({'path':path,'collection':'Dimensions','type':'dimension','unit':'px','css':css_name(path),'values':{'Mode 1':value}})
for path,target in component.items(): entries.append({'path':path,'collection':'Component tokens','type':'color','css':css_name(path),'aliases':{'Value':target}})
for path,modes in motion.items(): entries.append({'path':path,'collection':'Motion','type':'duration' if '/duration/' in path else 'cubicBezier','css':css_name(path),'values':modes,**({'unit':'ms'} if '/duration/' in path else {})})
assert len(entries)==113 and len({e['css'] for e in entries})==113
write_json(ROOT/'figma-variable-snapshot.json',{'source':'Figma Alula 1 — Design System','fileKey':'3nBk7rb73qcjyCW9QsoW4F','handoffNodeId':'21:3','note':'Transcribed from inspected Figma variable values and aliases. sRGB colors represented as original hex; not a finalized OKLCH generation algorithm. CSS names follow the normalized convention. Motion reduced easing is linear. DTCG files derived from this snapshot.','variableCount':len(entries),'variables':entries})

def block(sel, declarations,indent=''):
    return indent+sel+' {\n'+''.join(indent+'  '+k+': '+v+';\n' for k,v in declarations)+indent+'}\n'

def theme(mode):
    return [('color-scheme',mode.lower())]+[(css_name(k),f'var({css_name(v[mode])})') for k,v in semantic.items()]+[(css_name(k),f'var({css_name(v)})') for k,v in component.items()]

def motion_css(mode):
    return [(css_name(k),str(v[mode])+('ms' if '/duration/' in k else '')) for k,v in motion.items()]
css='/* Alula handoff reference. Generated from the inspected Figma snapshot.\n * Do not hand-edit; replace with the repository token build.\n * Theme and motion selectors are proposed integration conventions.\n */\n\n'
css+=block(':root',[(css_name(k),v) for k,v in palette.items()]+[(css_name(k),f'{v}px') for k,v in dimensions.items()])+'\n'
css+=block(':root, [data-al-theme="light"], [data-al-theme="system"]',theme('Light'))+'\n'
css+=block('[data-al-theme="dark"]',theme('Dark'))+'\n'
css+='@media (prefers-color-scheme: dark) {\n'+block(':root:not([data-al-theme]), [data-al-theme="system"]',theme('Dark'),'  ')+'}\n\n'
css+=block(':root, [data-al-motion]',motion_css('Standard'))+'\n'
css+=block('[data-al-motion="reduced"]',motion_css('Reduced'))+'\n'
css+='@media (prefers-reduced-motion: reduce) {\n'+block(':root, [data-al-motion]',motion_css('Reduced'),'  ')+'}\n'
(ROOT/'alula-reference.css').write_text(css,encoding='utf-8')

def luminance(hexstr):
    vals=[int(hexstr[i:i+2],16)/255 for i in (1,3,5)]
    vals=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in vals]
    return sum(a*b for a,b in zip(vals,[.2126,.7152,.0722]))

pairs='''primary on-primary 4.5
primary-hover on-primary 4.5
primary-pressed on-primary 4.5
secondary on-secondary 4.5
primary-container on-primary-container 4.5
secondary-container on-secondary-container 4.5
tertiary-container on-tertiary-container 4.5
error-container on-error-container 4.5
background on-surface 4.5
surface on-surface 4.5
surface on-surface-muted 4.5
surface-raised on-surface-muted 4.5
surface primary 4.5
surface error 4.5
surface outline 3
surface focus 3
selected on-selected 4.5
background outline 3
surface-raised outline 3
disabled-container on-disabled exempt'''
report=[]
for row in pairs.splitlines():
    bg,fg,minimum=row.split()
    result={'background':'color/'+bg,'foreground':'color/'+fg,'minimum':None if minimum=='exempt' else float(minimum)}
    for mode in ['Light','Dark']:
        a,b=sorted([luminance(palette[semantic['color/'+k][mode]]) for k in [bg,fg]])
        ratio=(b+.05)/(a+.05)
        result[mode]={'ratio':round(ratio,2),'passes':None if minimum=='exempt' else ratio>=float(minimum)}
    report.append(result)
assert all(r[mode]['passes'] for r in report if r['minimum'] is not None for mode in ['Light','Dark'])
write_json(ROOT/'contrast-audit.json',{'scope':'Design token pairings only, calculated from sRGB snapshot. Not component or WCAG certification. Disabled pair recorded without an active-control threshold.','activePairings':19,'activeThemeChecks':38,'results':report})
print('Generated',len(entries),'unique variables; 38 active color-pair checks passed.')

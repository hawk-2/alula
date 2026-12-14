"""Generate the component manifest from the inspected Figma component sets."""
import json
from pathlib import Path
from math import prod
p=Path(__file__).resolve().parent
file_key='3nBk7rb73qcjyCW9QsoW4F'
D=['Compact','Standard','Comfortable']; B=['Default','Hover','Pressed','Focused','Disabled']; S=['Off','On']; F=['Default','Focused','Disabled']; T=['Default','Hover','Focused','Disabled']; E=['Empty','Filled','Focused','Error','Disabled']; V=['0','25','50','75','100']; Tone=['Info','Success','Neutral','Error']
rows=[
('05 Actions','Button / Filled','4:70','al-button',{'Density':D,'State':B},'variant=filled'),
('05 Actions','Button / Tonal','4:101','al-button',{'Density':D,'State':B},'variant=tonal'),
('05 Actions','Button / Outline','4:132','al-button',{'Density':D,'State':B},'variant=outline'),
('05 Actions','Icon button / Tonal','15:77','al-icon-button',{'Density':D,'State':B},'Swappable Lucide icon; required accessible name.'),
('05 Actions','Connected action / Segment','15:142','al-segment',{'Position':['Start','Middle','End'],'Selected':S,'State':B},'Compose with al-segment-group; derive position from order and direction.'),
('06 Inputs & Selection','Text field','5:77','al-text-field',{'Density':D,'State':E},'Native input; independent value, error, focus, disabled.'),
('06 Inputs & Selection','Checkbox','5:99','al-checkbox',{'Selected':['Off','On','Mixed'],'State':F},'Native checkbox semantics, including indeterminate.'),
('06 Inputs & Selection','Radio','5:121','al-radio',{'Selected':S,'State':F},'Compose with al-radio-group.'),
('06 Inputs & Selection','Switch','5:146','al-switch',{'Selected':S,'State':F},'Binary switch; no mixed state.'),
('06 Inputs & Selection','Select','16:82','al-select',{'Density':['Standard','Comfortable'],'State':E},'Prefer native select; support options and form participation.'),
('06 Inputs & Selection','Textarea','16:133','al-textarea',{'Density':['Standard','Comfortable'],'State':E},'Native textarea; allow fluid width and text wrapping.'),
('06 Inputs & Selection','Slider','16:221','al-slider',{'Value':V,'State':F},'Continuous or stepped runtime value; Figma values are samples.'),
('07 Navigation','Tab','7:26','al-tab',{'Selected':S,'State':T},'Compose with al-tabs and tab panels.'),
('07 Navigation','Navigation item','7:43','al-nav-item',{'Selected':S,'State':T},'Navigation anchor with aria-current as appropriate.'),
('07 Navigation','Segment','7:60','al-segment',{'Selected':S,'State':T},'Standalone visual alternative; not a second runtime component.'),
('08 Surfaces & Layout','Card','7:74','al-card',{'Emphasis':['Flat','Raised','Outlined']},'Noninteractive container by default.'),
('08 Surfaces & Layout','Accordion','7:84','al-accordion',{'Expanded':S},'Native details/summary or equivalent disclosure behavior.'),
('08 Surfaces & Layout','Divider','7:87','al-divider',{'Orientation':['Horizontal','Vertical']},'Decorative or semantic separator.'),
('09 Feedback','Alert','7:104','al-alert',{'Tone':Tone},'Appropriate live region only for dynamically announced feedback.'),
('09 Feedback','Badge','7:113','al-badge',{'Tone':Tone},'Static text/status; avoid automatic live region.'),
('09 Feedback','Progress / Linear','7:133','al-progress',{'Value':V},'Native progress semantics; support range and indeterminate where required.'),
('10 Overlays','Menu item','8:16','al-menu-item',{'State':['Default','Hover','Focused','Selected','Disabled']},'Compose with al-menu; keyboard navigation and focus restoration.'),
('10 Overlays','Tooltip','8:22','al-tooltip',{'Content':['Short','Extended']},'Supplementary text; not substitute for accessible name.'),
('10 Overlays','Dialog','8:37','al-dialog',{'Purpose':['Confirmation','Information']},'Native dialog where practical; explicit confirmation and dismissal.'),
('11 Data Display','Chip / Filter','8:54','al-chip',{'Selected':S,'State':F},'Selectable filter chip with button semantics.'),
('11 Data Display','Avatar / Initials','8:63','al-avatar',{'Size':['24','32','40','48']},'Initials fallback; optional image is an implementation proposal.'),
('11 Data Display','Table row','8:127','native table + tr',{'Density':D,'State':['Default','Hover','Selected']},'CSS pattern; retain valid native table markup.')]
sets=[]
for page,name,node,api,axes,note in rows:
    sets.append({'page':page,'figmaName':name,'nodeId':node,'url':f'https://www.figma.com/design/{file_key}?node-id={node.replace(":","-")}','proposedImplementation':api,'axes':axes,'variantCount':prod(len(x) for x in axes.values()),'note':note})
assert len(sets)==27 and sum(s['variantCount'] for s in sets)==233
manifest={'fileKey':file_key,'source':'Inspected Alula 1 Figma component sets','status':'Implementation candidate; API names are proposed, not yet released','setCount':27,'variantCount':233,'sets':sets,'supportingCompositions':{'al-segment-group':'15:142','al-radio-group':'5:121','al-tabs':'7:26','al-menu':'8:16'},'iconLibrary':{'nodeId':'11:2','count':32,'source':'Official Lucide vectors; import from upstream in code, preserve license.'},'showcase':{'light':'12:2','dark':'12:108'},'patterns':'11:220','handoff':'21:3'}
(p/'components.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print('Verified',len(sets),'sets;',sum(s['variantCount'] for s in sets),'variants.')

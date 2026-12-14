from pathlib import Path
import re,sys
version,tag,user=sys.argv[1:]
p=Path('deploy/kustomization.yaml'); s=p.read_text()
def update(name,image):
 global s
 pattern=r'(- name: '+re.escape(name)+r'\n  newName: )[^\n]+(\n  newTag: )[^\n]+'
 s,n=re.subn(pattern,lambda m:m[1]+user+'/'+image+m[2]+'"'+tag+'"',s)
 assert n==1,name
if version=='v1':
 update('order-local','msa-order');update('inventory-v1-local','msa-inventory')
elif version=='v2':
 assert 'newTag: placeholder' not in s.split('- name: inventory-v2-local')[0], 'Run v1 CI first'
 update('inventory-v2-local','msa-inventory')
 if '- inventory-v2.yaml' not in s:s=s.replace('- inventory-v1.yaml','- inventory-v1.yaml\n- inventory-v2.yaml')
else: raise ValueError(version)
p.write_text(s)

import json, zipfile
from pathlib import Path
from lxml import etree
from pypdf import PdfReader
import openpyxl
base=Path('C:/Users/tulio/Downloads')
out=Path('C:/Users/tulio/Desktop/EcultivoCopia/.codex-deck-work')
pdf=PdfReader(base/'Guia-Soporte-Certamen-Proyectos-Etapa-Regional-bf8337bf8335.pdf')
(out/'guide.txt').write_text('\n\n'.join(f'PAGE {i+1}\n{p.extract_text()}' for i,p in enumerate(pdf.pages)),encoding='utf-8')
wb=openpyxl.load_workbook(base/'ECultivo_3_versiones_costos_y_equilibrio.xlsx',data_only=False)
wv=openpyxl.load_workbook(base/'ECultivo_3_versiones_costos_y_equilibrio.xlsx',data_only=True)
data={s.title:[{c.coordinate:{'formula':c.value,'value':wv[s.title][c.coordinate].value} for c in row if c.value is not None} for row in s if any(c.value is not None for c in row)] for s in wb}
(out/'excel.json').write_text(json.dumps(data,ensure_ascii=False,indent=2,default=str),encoding='utf-8')
ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main'}
with zipfile.ZipFile(base/'Presentacion_ECultivo_v2 (1).pptx') as z:
 slides=[]
 for name in sorted([n for n in z.namelist() if __import__('re').match(r'ppt/slides/slide\d+.xml$',n)],key=lambda n:int(__import__('re').search(r'slide(\d+)',n)[1])):
  root=etree.fromstring(z.read(name))
  slides.append({'slide':name,'shapes':[{'id':s.xpath('.//p:cNvPr/@id',namespaces=ns),'text':s.xpath('.//a:t/text()',namespaces=ns)} for s in root.xpath('//p:sp|//p:graphicFrame',namespaces=ns)]})
 (out/'slides.json').write_text(json.dumps(slides,ensure_ascii=False,indent=2),encoding='utf-8')
 print(z.read('ppt/presentation.xml').decode()[:1800])
print('Pages',len(pdf.pages),'Sheets',wb.sheetnames,'Slides',len(slides))

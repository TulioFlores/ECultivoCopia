import json,openpyxl
from pathlib import Path
src=Path('C:/Users/tulio/Downloads/ECultivo_3_versiones_costos_y_equilibrio (1).xlsx')
a=openpyxl.load_workbook(src,data_only=False)
b=openpyxl.load_workbook(src,data_only=True)
data={s.title:{c.coordinate:{'formula':c.value,'value':b[s.title][c.coordinate].value} for row in s for c in row if c.value is not None} for s in a}
Path('.codex-deck-work/revision-excel.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
for s,cells in data.items():
 print('\nSHEET',s)
 for row in a[s]:
  if s in ['Interior','Exterior','MultiZona 4'] and row[0].row<29:continue
  parts=[f'{c.coordinate}: {cells[c.coordinate]["value"]}'+(' ['+str(c.value)+']' if c.data_type=='f' else '') for c in row if c.value is not None]
  if parts:print(' | '.join(parts))

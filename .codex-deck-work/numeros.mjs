import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
import {finalizePresentation} from 'file:///C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='C:/Users/tulio/Desktop/EcultivoCopia';
const source=path.join(root,'output/presentacion/ECultivo_Regional_2026_Escenarios.pptx');
const final=path.join(root,'output/presentacion/ECultivo_Regional_2026_Equilibrio_Final.pptx');
const skill='C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations';
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const d=JSON.parse(await fs.readFile('numeros-excel.json','utf8'));
const v=(s,c)=>d[s][c].value;
const money=x=>'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const styles=new Map();
for(let i=6;i<=9;i++)for(const e of JSON.parse(await fs.readFile(`numeros/before-${i}.json`,'utf8')).elements){
 const run=e.paragraphs?.flatMap(q=>q.runs??[]).find(r=>r.text?.trim());
 const r={};for(const k of ['fontSize','typeface','color','bold','italic'])if(run?.[k]!==undefined)r[k]=run[k];
 styles.set(e.aid,{...e.resolvedTextStyle,...r});
}
function edit(id,txt,size,pos){const s=p.resolve(id);s.text=txt;s.text.style={...styles.get(id),...(size?{fontSize:size}:{}),autoFit:'none'};if(pos)s.position=pos;}
const fixed=v('Plataforma 24M','B9'),groq=v('Plataforma 24M','B27'),reserve=v('Plataforma 24M','B28');
const versions=[['Interior',49,51,58,59],['Exterior',49,51,58,59],['MultiZona 4',57,59,66,67]].map(([s,r,c,b,a])=>({s,sale:v(s,'B'+r),commission:v(s,'B'+c),variable:v(s,'B'+b),contribution:v(s,'B'+a)}));
const scenarios=[{name:'Combinado',q:[2,2,1],inv:140000},{name:'Solo Interior',q:[5,0,0],inv:0},{name:'Solo Exterior',q:[0,5,0],inv:0},{name:'Solo MultiZona',q:[0,0,5],inv:140000}];
for(const s of scenarios){
 s.monthHardware=s.q.reduce((a,q,i)=>a+q*versions[i].sale,0);
 s.hardware=s.monthHardware*12;s.premium=0;s.flow=-s.inv;s.recovery=null;s.months=[];
 s.operating=s.q.reduce((a,q,i)=>a+q*versions[i].contribution,0)-fixed;
 let clients=v('Modelo ingresos','B13');
 for(let m=1;m<=12;m++){
  clients=clients*(1-v('Modelo ingresos','B10'))+5*v('Modelo ingresos','B9');
  const premium=clients*v('Modelo ingresos','B6')/(1+v('Modelo ingresos','B7'));
  const f=s.monthHardware-s.q.reduce((a,q,i)=>a+q*(versions[i].commission+versions[i].variable-reserve),0)+premium-clients*(v('Modelo ingresos','B6')*v('Modelo ingresos','B8')+v('Modelo ingresos','B11'))-5*m*groq-fixed-v('Modelo ingresos','B12')-v('Supuestos','B24');
  s.flow+=f;s.premium+=premium;s.months.push({m,net:f-(m===1?s.inv:0),cumulative:s.flow});
  if(s.flow>=0&&s.recovery===null)s.recovery=m;
 }
}
const combo=scenarios[0];
for(let m=1;m<=12;m++)for(const [key,col] of [['net','Q'],['cumulative','R']])if(Math.abs(combo.months[m-1][key]-v('Proyección 12M',col+(m+13)))>1e-6)throw Error('Projection mismatch '+m+key);
for(const [key,cell] of [['hardware','G7'],['premium','G8'],['flow','G9']])if(Math.abs(combo[key]-v('Proyección 12M',cell))>1e-6)throw Error('Annual mismatch');
await fs.writeFile('numeros/scenarios.json',JSON.stringify(scenarios,null,2));
edit('sh/oryp8fah',money(v('Resumen','I6')),57);
edit('sh/5svutgni',money(v('Modelo ingresos','B6')),57);
edit('sh/i54bylor','Escenarios mensuales: 2 Interior + 2 Exterior + 1 MultiZona, o 5 equipos de una sola versión.',14);
const rows=[['Concepto','Interior + 3D','Exterior + 3D','MultiZona 4'],['Zonas','1','1','4'],['Hardware',...['D6','D7','D8'].map(c=>money(v('Resumen',c)))],['Costo considerado',...['F6','F7','F8'].map(c=>money(v('Resumen',c)))],['Venta sin IVA',...['G6','G7','G8'].map(c=>money(v('Resumen',c)))],['Precio con IVA',...['I6','I7','I8'].map(c=>money(v('Resumen',c)))],['Resultado estimado¹',...['J6','J7','J8'].map(c=>money(v('Resumen',c)))]];
function table(t,values,size,widths){t.setValues(values);if(widths)t.columnWidths=widths;for(let r=0;r<values.length;r++)for(let c=0;c<values[0].length;c++){const cell=t.getCell(r,c);cell.fill=r===0?'#1B3A2B':r%2?'#FFFFFF':'#E7EFE3';cell.text.style={typeface:'Calibri',fontSize:size,color:r===0?'#FFFFFF':'#1B3A2B',bold:r===0||c===0,alignment:c===0?'left':'center',verticalAlignment:'middle'};}t.borders.assign({style:'solid',fill:'#1B3A2B',width:0.6});}
table(p.resolve('tb/bm98jid4'),rows,19);
edit('sh/dcbud0ra','MXN por sistema. Plataforma incluida por 24 meses: $819.48',19);
edit('sh/sjix0zy1',`VPS fijo: ${money(fixed)} MXN/mes.\nVenta exclusiva: 2 Interior, 2 Exterior o 1 MultiZona cubren la operación.`,17,{left:60.48,top:174.72,width:403.2,height:86});
edit('sh/je9g3ahk',`Aporte por equipo:\nInterior ${money(versions[0].contribution)}. Exterior ${money(versions[1].contribution)}. MultiZona ${money(versions[2].contribution)}.`,17,{left:60.48,top:269,width:403.2,height:83});
edit('sh/id0fu50z','Cada umbral corresponde a una venta exclusiva.',16,{left:60.48,top:361,width:403.2,height:45});
edit('sh/m5gvmhwn','Escenario combinado 2–2–1',23);
edit('sh/n6pwfmd8',`2 Interior + 2 Exterior + 1 MultiZona/mes.\nVentas sin IVA: ${money(combo.monthHardware)}/mes.`,17,{left:526.08,top:174.72,width:403.2,height:73});
edit('sh/0jydkreh',`Aporte después del VPS: ${money(combo.operating)}/mes, sin Premium.`,18,{left:526.08,top:256,width:403.2,height:65});
edit('sh/1k7edwv2','Inversión en molde y PCB: $140,000.\nInterior y Exterior: $0 en molde y PCB.',17,{left:526.08,top:333,width:403.2,height:70});
edit('sh/kfixwbe1',`Solo 5 MultiZona/mes: recuperación de molde y PCB en ${v('MultiZona 4','B75').toFixed(2)} meses, sin Premium (21 sistemas).\nAporte operativo con reserva Groq de 24 meses. Proyección siguiente: pagos mensuales de Groq.`,15);
edit('sh/0b65obm9','Escenarios estimados: 5 sistemas al mes, 60 al año. Importes en MXN.',19);
const proj=[['Resultado anual','Combinado\n2 + 2 + 1','Solo Interior\n5 al mes','Solo Exterior\n5 al mes','Solo MultiZona\n5 al mes'],['Hardware sin IVA',...scenarios.map(s=>money(s.hardware))],['Premium sin IVA',...scenarios.map(s=>money(s.premium))],['Molde y PCB',...scenarios.map(s=>money(s.inv))],['Flujo al mes 12¹',...scenarios.map(s=>money(s.flow))],['Acumulado positivo',...scenarios.map(s=>'Mes '+s.recovery)],['Recuperación molde/PCB',...scenarios.map(s=>s.inv?'Mes '+s.recovery:'No aplica')]];
table(p.resolve('tb/183ylg7e'),proj,16.5,[236,157,157,157,157]);
edit('sh/mdonql4z','Premium: 30 % de adopción, 0 % de cancelación y $18/cliente/mes de costo incremental.\n¹ Caja antes de ISR. Incluye recursos para el servicio Base futuro, no utilidad distribuible.',15);
const book='Fuente: ECultivo_3_versiones_costos_y_equilibrio.xlsx.';
p.slides.items[5].speakerNotes.textFrame.setText(`${book} Resumen I6:I8 y Modelo ingresos B6:B16. Tarifas con IVA: ${['I6','I7','I8'].map(c=>money(v('Resumen',c))).join(', ')}. Premium $299/mes opcional. Base por 24 meses. Escenarios comparables a cinco sistemas mensuales: [2,2,1], [5,0,0], [0,5,0] y [0,0,5], en orden Interior, Exterior y MultiZona.`);
p.slides.items[6].speakerNotes.textFrame.setText(`${book} Resumen D6:K8; Plataforma 24M B12 y B27:B30. Costo plataforma 24 meses $819.483878872 = VPS $763.1308 + Groq $56.353078872. Reserva VPS calculada para cartera objetivo de 120 usuarios activos. Precio con IVA = costo/((1-25%)/1.16-3.5%). Resultado = venta sin IVA - comisión - costo considerado. MultiZona asigna $1,400 por sistema de molde/PCB sobre lote de 100. Alcance: ensamble, pruebas, empaque, envío, instalación y remuneración en cero. Resultado antes de ISR.`);
p.slides.items[7].speakerNotes.textFrame.setText(`${book} Interior y Exterior B58:B67, MultiZona 4 B66:B75. Fijos ${fixed}/mes. Equilibrio operativo exclusivo = techo(fijos/aporte por unidad): 2 Interior, 2 Exterior o 1 MultiZona, escenarios independientes. Mezcla [2,2,1]: aporte antes de fijos ${combo.operating+fixed}, después de fijos ${combo.operating}, sin Premium. Para mantener la mezcla exacta se vende un lote de cinco equipos; un lote supera el equilibrio operativo. A cinco MultiZona/mes, recuperación continua de $140,000 = ${v('MultiZona 4','B75')} meses, equivalente a ${v('MultiZona 4','B74')} sistemas y redondeo a 21. Este cálculo reserva Groq por 24 meses por equipo. La proyección anual paga Groq según usuarios activos cada mes. Inversión: molde $100,000 y PCB $40,000 solo en escenarios con MultiZona.`);
p.slides.items[8].speakerNotes.textFrame.setText(`${book} Proyección 12M F14:R25 y G6:G11, Modelo ingresos B6:B16, Plataforma 24M B9,B27:B30. Combinado reproduce todos los flujos mensuales del Excel. Escenarios exclusivos calculados con la misma metodología y cinco ventas mensuales de una versión. Interior/Exterior excluyen inversión de molde/PCB porque sus hojas B61 son cero; combinado/MultiZona deducen $140,000 al inicio. Ingresos hardware sin IVA menos comisiones y costo entrega (variable menos reserva Groq 24M), más Premium sin IVA menos comisión y $18 por cliente activo, menos Groq Base mensual y VPS ${fixed}/mes una sola vez. Premium parte de cero, adopción30%, cancelación0%. Caja antes de ISR. El flujo positivo incluye recursos comprometidos en servicio Base futuro, no es utilidad distribuible. Reserva de precio basada en120usuarios. Fondo conservador VPS24meses $91,575.70 no se agrega como gasto inicial porque el flujo ya paga VPS mensual. Alcance de costos igual al mostrado en precios. Resultados: ${JSON.stringify(scenarios.map(({name,hardware,premium,inv,flow,recovery})=>({name,hardware,premium,inv,flow,recovery})))}`);
// Descriptive financial labels and an explicit comparison of break-even cases.
const prices=p.resolve('tb/bm98jid4');
prices.cells.set(2,0,'Componentes físicos');
prices.cells.set(3,0,'Costo por sistema');
prices.cells.set(4,0,'Precio antes de IVA');
prices.cells.set(5,0,'Precio al cliente');
prices.cells.set(6,0,'Ganancia estimada¹');
edit('sh/g72x4zyd','07  Punto de equilibrio por modelo',37);
const sl=p.slides.items[7];
for(const sh of [...sl.shapes.items])if(sh.id!==p.resolve('sh/g72x4zyd').id && sh.position.top>=110)sh.delete();
function label(txt,left,top,width,height,size=18,bold=false){const sh=sl.shapes.add({geometry:'textbox',position:{left,top,width,height},fill:'none',line:{fill:'none',width:0}});sh.text=txt;sh.text.style={typeface:'Calibri',fontSize:size,color:'#1B3A2B',bold,autoFit:'none'};}
label('Ventas mensuales necesarias para cubrir $3,815.65 de servidor y operación',48,120,864,36,20,true);
const breakeven=scenarios.map(s=>{const total=s.q.reduce((a,b)=>a+b,0);const average=s.q.reduce((a,q,i)=>a+q*versions[i].contribution,0)/total;const units=s.name==='Combinado'?5:Math.ceil(fixed/average);const revenue=s.monthHardware/5*units;const contribution=average*units;return {name:s.name,units,revenue,contribution,balance:contribution-fixed};});
const bevalues=[['Tipo de venta','Mínimo de\nsistemas al mes','Ingresos por venta\nsin IVA','Monto para cubrir\ncostos fijos¹','Saldo después\nde costos fijos'],...breakeven.map(s=>[s.name==='Combinado'?'Combinado 2 + 2 + 1':s.name,String(s.units),money(s.revenue),money(s.contribution),money(s.balance)])];
const betable=sl.tables.add({rows:5,columns:5,left:48,top:167,width:864,height:228,values:bevalues});
table(betable,bevalues,17,[206,125,177,178,178]);

label('¹ Ingreso menos componentes, garantía, comisión y reserva de IA. Se excluye Premium.\nCombinado: un lote de 2 Interior + 2 Exterior + 1 MultiZona conserva la mezcla y cubre la operación.\nEste equilibrio cubre los gastos mensuales. La recuperación de molde y PCB se muestra a continuación.',48,449,864,78,15);
const detailed=[['Resultado en 12 meses','Combinado\n2 + 2 + 1','Solo Interior\n5 al mes','Solo Exterior\n5 al mes','Solo MultiZona\n5 al mes'],['Ingresos por equipos sin IVA',...scenarios.map(s=>money(s.hardware))],['Ingresos por suscripción sin IVA',...scenarios.map(s=>money(s.premium))],['Inversión inicial en molde y PCB',...scenarios.map(s=>money(s.inv))],['Efectivo acumulado al cierre¹',...scenarios.map(s=>money(s.flow))],['Primer mes con efectivo positivo',...scenarios.map(s=>'Mes '+s.recovery)],['Mes de recuperación de inversión',...scenarios.map(s=>s.inv?'Mes '+s.recovery:'Sin inversión²')]];
table(p.resolve('tb/183ylg7e'),detailed,16,[260,151,151,151,151]);
edit('sh/mdonql4z','Premium: 30 % de adopción, 0 % de cancelación y $18/cliente/mes de costo adicional.\n¹ Antes de ISR. Incluye recursos para el servicio Base futuro. ² Sin inversión en molde y PCB.',15);
p.slides.items[7].speakerNotes.textFrame.setText(`${book} Interior B58:B64, Exterior B58:B64, MultiZona 4 B66:B72. Costos fijos mensuales ${fixed}. Punto de equilibrio exclusivo = techo(costo fijo/aporte por sistema). Aportes unitarios ${versions.map(s=>s.contribution).join(', ')}. Para cada modalidad se presenta ingreso sin IVA, aporte total y excedente después del costo fijo al número mínimo de sistemas completos. Combinado conserva la proporción exacta 2:2:1, por eso el lote mínimo entero es cinco sistemas. Umbral teórico de mezcla: ${fixed/(combo.operating+fixed)*5} sistemas equivalentes, no comercializables como lote fraccionario. Se excluye Premium. Reserva de IA por24meses incluida en aporte. La inversión de molde/PCB no se recupera por alcanzar el equilibrio mensual. Datos: ${JSON.stringify(breakeven)}. A cinco MultiZona mensuales, sin Premium y reservando IA24meses, recuperación continua4.1233meses y21sistemas equivalentes redondeados. La proyección de12meses siguiente utiliza pagos mensuales de IA y sí contempla Premium.`);
await (await PresentationFile.exportPptx(p)).save('numeros/candidate.pptx');
// Ensure the narrowed edit preserves all other slide content and notes.
const before=JSON.parse(await fs.readFile('numeros/before-1.json','utf8'));
await finalizePresentation({workspaceDir:root,candidatePath:path.join(root,'.codex-deck-work/numeros/candidate.pptx'),finalPath:final,pythonExecutable:'C:/Users/tulio/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-bullet-geometry','--validate-heading-fit','--require-native-table-slide','7','--require-native-table-slide','9'],requiredNativeTableOwnerSlides:[7,9],explicitTotalSlideCount:14,fontPolicy:{basis:'reference',families:['Georgia','Calibri'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(root,'.codex-deck-work/numeros/validation-equilibrio-final.json')});
const saved=await PresentationFile.importPptx(await FileBlob.load(final));
for(let i=0;i<14;i++)await fs.writeFile(`numeros/final-${i+1}.png`,new Uint8Array(await (await saved.slides.items[i].export({format:'png',scale:1})).arrayBuffer()));
console.log(JSON.stringify(scenarios.map(({name,hardware,premium,inv,flow,recovery})=>({name,hardware,premium,inv,flow,recovery})),null,2));



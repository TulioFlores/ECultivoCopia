import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
import {finalizePresentation} from 'file:///C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='C:/Users/tulio/Desktop/EcultivoCopia',dir=path.join(root,'.codex-deck-work/subscription');
await fs.mkdir(dir,{recursive:true});
const source=path.join(root,'output/presentacion/ECultivo_Regional_2026_Equilibrio_Final.pptx');
const final=path.join(root,'output/presentacion/ECultivo_Regional_2026_Suscripcion_Obligatoria.pptx');
const skill='C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations';
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const d=JSON.parse(await fs.readFile('numeros-excel.json','utf8')),v=(s,c)=>d[s][c].value;
const money=x=>'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const snapshot=(await p.inspect({kind:'textbox,table,notes',maxChars:1000000})).ndjson.split('\n').filter(Boolean).map(JSON.parse);
const styles=new Map();
for(let i=0;i<14;i++){
 const layout=JSON.parse(await (await p.slides.items[i].export({format:'layout'})).text());
 for(const e of layout.elements){const run=e.paragraphs?.flatMap(q=>q.runs??[]).find(r=>r.text?.trim());const r={};for(const k of ['fontSize','typeface','color','bold','italic'])if(run?.[k]!==undefined)r[k]=run[k];styles.set(e.aid,{...e.resolvedTextStyle,...r});}
 await fs.writeFile(path.join(dir,`before-${i+1}.png`),new Uint8Array(await (await p.slides.items[i].export({format:'png',scale:1})).arrayBuffer()));
}
function edit(id,txt,size){const s=p.resolve(id);s.text=txt;s.text.style={...styles.get(id),...(size?{fontSize:size}:{}),autoFit:'none'};}
edit('sh/87ipkzal','Compra del equipo y acceso a la plataforma por 24 meses',25);
edit('sh/u1kbu1ov','RENOVACIÓN DESDE EL MES 25',11);
edit('sh/47mt0b6x','MXN con IVA por cliente al mes',17);
edit('sh/svmt4v6t','Incluye sensores, panel solar y microcontrolador.\n24 meses de acceso a la plataforma sin mensualidad adicional.\nMonitoreo, alertas y asistencia de EBee.',17);
edit('sh/dcnm98zm','Al terminar los 24 meses incluidos, el pago mensual es obligatorio para seguir usando la plataforma.\nSin pago, se suspende el acceso a la plataforma.',18);
edit('sh/i54bylor','Los 24 meses incluidos se cuentan desde la activación de cada equipo.',15);
edit('sh/dcbud0ra','Precios en MXN por equipo, con 24 meses de plataforma incluidos.',19);
edit('sh/9gza9sze','Capacitación y acompañamiento de uso. Renovación mensual obligatoria de la plataforma desde el mes 25.',18);
const fixed=v('Plataforma 24M','B9'),groq=v('Plataforma 24M','B27'),reserve=v('Plataforma 24M','B28'),support=v('Modelo ingresos','B11');
const versions=[['Interior',49,51,58],['Exterior',49,51,58],['MultiZona 4',57,59,66]].map(([s,r,c,b])=>({sale:v(s,'B'+r),commission:v(s,'B'+c),delivery:v(s,'B'+b)-reserve}));
const sc=[{name:'Combinado',q:[2,2,1],inv:140000},{name:'Interior',q:[5,0,0],inv:0},{name:'Exterior',q:[0,5,0],inv:0},{name:'MultiZona',q:[0,0,5],inv:140000}];
for(const s of sc){s.hardware=s.q.reduce((a,q,i)=>a+q*versions[i].sale,0)*12;s.flow=-s.inv;s.recovery=null;s.months=[];for(let m=1;m<=12;m++){const f=s.q.reduce((a,q,i)=>a+q*(versions[i].sale-versions[i].commission-versions[i].delivery),0)-fixed-5*m*(groq+support);s.flow+=f;s.months.push({m,flow:f,cumulative:s.flow});if(s.flow>=0&&!s.recovery)s.recovery=m;}const check=s.hardware-s.q.reduce((a,q,i)=>a+q*(versions[i].commission+versions[i].delivery),0)*12-fixed*12-390*(groq+support)-s.inv;if(Math.abs(check-s.flow)>1e-6)throw Error('Flow check');}
const t=p.resolve('tb/183ylg7e');
const vals=[['Resultado en 12 meses','Combinado\n2 + 2 + 1','Solo Interior\n5 al mes','Solo Exterior\n5 al mes','Solo MultiZona\n5 al mes'],['Ingresos por equipos sin IVA',...sc.map(s=>money(s.hardware))],['Ingresos por suscripción',...sc.map(s=>'$0.00')],['Inversión inicial en molde y PCB',...sc.map(s=>money(s.inv))],['Efectivo acumulado al cierre¹',...sc.map(s=>money(s.flow))],['Primer mes con efectivo positivo',...sc.map(s=>'Mes '+s.recovery)],['Mes de recuperación de inversión',...sc.map(s=>s.inv?'Mes '+s.recovery:'Sin inversión²')]];
t.setValues(vals);for(let r=0;r<7;r++)for(let c=0;c<5;c++)t.getCell(r,c).text.style={typeface:'Calibri',fontSize:16,color:r===0?'#FFFFFF':'#1B3A2B',bold:r===0||c===0,alignment:c===0?'left':'center',verticalAlignment:'middle'};
edit('sh/mdonql4z','Año 1: plataforma incluida. Servidor, IA y soporte de $18/usuario/mes a cargo del negocio.\n¹ Antes de ISR, con recursos para servicio futuro. ² Sin inversión en molde y PCB.',15);
// The monthly operating threshold depends on the installed customer base.
const be=snapshot.find(r=>r.kind==='table'&&r.slide===8);
const bt=p.resolve(be.id);
const active=60,monthly=fixed+active*(groq+support);
const bevals=[['Tipo de venta','Mínimo de\nsistemas al mes','Ingresos por venta\nsin IVA','Monto para cubrir\noperación¹','Saldo después\nde operación']];
for(const s of sc){const unit=s.q.reduce((a,q,i)=>a+q*(versions[i].sale-versions[i].commission-versions[i].delivery),0)/5;const units=s.name==='Combinado'?5:Math.ceil(monthly/unit);const rev=s.hardware/60*units;bevals.push([s.name==='Combinado'?'Combinado 2 + 2 + 1':'Solo '+s.name,String(units),money(rev),money(unit*units),money(unit*units-monthly)]);}
bt.setValues(bevals);for(let r=0;r<5;r++)for(let c=0;c<5;c++)bt.getCell(r,c).text.style={typeface:'Calibri',fontSize:17,color:r===0?'#FFFFFF':'#1B3A2B',bold:r===0||c===0,alignment:c===0?'left':'center',verticalAlignment:'middle'};
const sub=snapshot.find(r=>r.kind==='textbox'&&r.slide===8&&r.text.startsWith('Ventas mensuales'));
edit(sub.id,`Equilibrio al cierre del año 1: ${money(monthly)}/mes para 60 usuarios activos`,19);
const foot=snapshot.find(r=>r.kind==='textbox'&&r.slide===8&&r.text.startsWith('¹ Ingreso'));
edit(foot.id,'¹ Ventas menos componentes, garantía y comisión. Operación: servidor, IA y soporte mensual.\nReferencia: 60 usuarios activos, incluidos los nuevos del mes, sin cobro de suscripción.\nCombinado conserva la mezcla 2 + 2 + 1. El umbral aumenta conforme crece la cartera de usuarios.',15);
for(let i=0;i<14;i++){const note=snapshot.find(r=>r.kind==='notes'&&r.slide===i+1);if(note)p.slides.items[i].speakerNotes.textFrame.setText(note.text.replaceAll('Base','incluido').replaceAll('Premium','suscripción').replaceAll('como servicio opcional','obligatoria desde el mes 25'));}
const basis='Fuentes: ECultivo_3_versiones_costos_y_equilibrio.xlsx y decisión comercial del equipo del 24-sep-2026. Precio de renovación $299/mes con IVA, conservado de la tarifa anterior. Cada equipo incluye 24meses de plataforma desde su activación. Desde el mes25, pago obligatorio para mantener acceso. No se afirma bloqueo del hardware. ';
p.slides.items[5].speakerNotes.textFrame.setText(basis);
p.slides.items[6].speakerNotes.textFrame.setText(basis+'Precios de equipos preservados del Excel; incluyen reserva estimada de plataforma de $819.48 por24meses para cartera objetivo120usuarios. El costo de soporte se reconoce mensualmente en el flujo actualizado. El margen de la tabla corresponde al costo por sistema del Excel, antes de gastos operativos adicionales e ISR.');
p.slides.items[7].speakerNotes.textFrame.setText(basis+`Equilibrio operativo evaluado con60usuarios activos totales al mes12. Operación mensual=${fixed}+60*(${groq}+${support})=${monthly}. Aporte por venta excluye reservas VPS/Groq para evitar contarlos dos veces porque se pagan por mes. Ventas exclusivas mínimas=techo(operación/aporte). Mezcla exacta mínima de un lote de5sistemas. Sin ingresos de suscripción en primer año. El equilibrio se recalcula cuando cambia la cartera. Resultados ${JSON.stringify(bevals)}.`);
p.slides.items[8].speakerNotes.textFrame.setText(basis+'Proyección ajustada respecto al Excel: ingresos por suscripción0 durante12meses; no se aplica adopción30% ni comisión de cobro de suscripción. Supuesto de costos: se conserva costo de soporte/consumo adicional de18MXN por usuario activo al mes y se aplica a todos los clientes con acceso incluido. Groq Base se paga adicionalmente según usuarios activos. Se parte de cero clientes y se venden5equipos mensuales, cartera60 al mes12, suma390meses-usuario. Fijos3815.654/mes. Inversión140000 solo para escenarios con MultiZona. No se registra utilidad distribuible: parte de la caja atiende obligación futura del servicio incluido. Resultados '+JSON.stringify(sc));
p.slides.items[10].speakerNotes.textFrame.setText(basis+'La venta incluye acompañamiento inicial y24meses de plataforma. La renovación pagada mantiene el acceso a partir del mes25.');
await fs.writeFile(path.join(dir,'calculations.json'),JSON.stringify({sc,monthly,bevals},null,2));
await (await PresentationFile.exportPptx(p)).save(path.join(dir,'candidate.pptx'));
await finalizePresentation({workspaceDir:root,candidatePath:path.join(dir,'candidate.pptx'),finalPath:final,pythonExecutable:'C:/Users/tulio/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-heading-fit','--require-native-table-slide','7','--require-native-table-slide','8','--require-native-table-slide','9'],requiredNativeTableOwnerSlides:[7,8,9],explicitTotalSlideCount:14,fontPolicy:{basis:'reference',families:['Georgia','Calibri'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(dir,'validation.json')});
const saved=await PresentationFile.importPptx(await FileBlob.load(final));
for(let i=0;i<14;i++)await fs.writeFile(path.join(dir,`final-${i+1}.png`),new Uint8Array(await (await saved.slides.items[i].export({format:'png',scale:1})).arrayBuffer()));
console.log(JSON.stringify(sc.map(({name,flow,recovery})=>({name,flow,recovery}))));


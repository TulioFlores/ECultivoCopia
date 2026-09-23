import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
import {finalizePresentation} from 'file:///C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='C:/Users/tulio/Desktop/EcultivoCopia';
const source=path.join(root,'output/presentacion/ECultivoCorreccion.pptx');
const final=path.join(root,'output/presentacion/ECultivo_Regional_2026_Jurado.pptx');
const skill='C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations';
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const data=JSON.parse(await fs.readFile('revision-excel.json','utf8'));
const v=(s,c)=>data[s][c].value;
const money=x=>'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const styles=new Map();
for(let i=1;i<=14;i++)for(const e of JSON.parse(await fs.readFile(`revision/before-${i}.json`,'utf8')).elements){
 const run=e.paragraphs?.flatMap(q=>q.runs??[]).find(r=>r.text?.trim());
 const r={};for(const k of ['fontSize','typeface','color','bold','italic'])if(run?.[k]!==undefined)r[k]=run[k];
 styles.set(e.aid,{...e.resolvedTextStyle,...r});
}
function edit(id,txt,size,position){const s=p.resolve(id);s.text=txt;s.text.style={...styles.get(id),...(size?{fontSize:size}:{}),autoFit:'none'};if(position)s.position=position;return s;}
function n(i,txt){p.slides.items[i-1].speakerNotes.textFrame.setText(txt);}
const book='Fuente: ECultivo_3_versiones_costos_y_equilibrio (1).xlsx.';
const guide='Referencia: Guía Soporte InnovaTecNM 2026, Etapa Regional, Sector Agroindustrial, páginas 10–13 y 41–43.';
// Contenido dirigido al jurado, con capacidades y propuesta de valor.
edit('sh/w3i1sfa9','Agronomía de precisión y Tecnologías Agropecuarias.\nAplicación en producción primaria: riego y nutrición del cultivo.',14);
edit('sh/298ryl4v','Innovación incremental: medición y control con asesoría agronómica en un mismo sistema.',18);
edit('sh/n6ls3alk','Sensores de suelo y microclima con ESP32. Una bomba de riego y cuatro peristálticas. Versiones de una zona y diseño MultiZona con una central para cuatro áreas.',18);
edit('sh/83ulovat','Plataforma web\ny app móvil',23,{left:350,top:228,width:264,height:58});
edit('sh/v6l4jq94','Telemetría, historial y alertas desde la web o el celular. El productor consulta el estado del cultivo y controla el riego y la fertilización desde una misma plataforma.',18,{left:348,top:290,width:263,height:180});
edit('sh/943mhgre','EBee IA\nAsistente agronómico',22,{left:654,top:228,width:260,height:58});
edit('sh/f29gbyx0','Asistente con arquitectura RAG que utiliza datos del cultivo. Interpreta telemetría y analiza fotografías para apoyar la identificación de anomalías y las decisiones del productor.',18,{left:655,top:290,width:260,height:180});
edit('sh/ql8jytsj','ESP32 lee sensores y controla riego y dosificación. MQTT transmite datos a Mosquitto y TimescaleDB. La app web y móvil muestra datos y alertas. El diseño MultiZona utiliza RS485 cableado para cuatro zonas.',16);
edit('sh/a5kr2xg3','Integración de sensores, energía y actuadores.');
edit('sh/cf2tcr61','04  Prototipo e interfaces',39);
edit('sh/vu5kbihc','PROTOTIPO IoT CON ENERGÍA SOLAR',10);
edit('sh/v2twb6dw','ECultivo integra energía solar, batería y actuadores. Las interfaces web y móvil permiten consultar telemetría, alertas y diagnósticos, y controlar el riego.',18,{left:48,top:161,width:377,height:120});
edit('sh/i54fmlc7','Carcasa con electrónica integrada y conexiones para sensores.',18,{left:48,top:283,width:377,height:50});
edit('sh/sb6xsvu9','Alimentación mediante panel solar y banco de baterías.',18,{left:48,top:338,width:377,height:50});
edit('sh/hgrmpwj2','Una bomba de riego y cuatro bombas peristálticas para dosificación.',18,{left:48,top:393,width:377,height:50});
edit('sh/fe94nm1w','Panel web y móvil con telemetría, alertas y asistencia de EBee.',18,{left:48,top:448,width:377,height:65});
// Las cifras provienen del nuevo modelo, sin alterar el Excel.
edit('sh/oryp8fah',money(v('Resumen','I6')),57);
edit('sh/dcnm98zm','Asesoría agronómica con EBee IA.\nAnálisis del historial del cultivo.\nInterpretación de fotografías para apoyar la detección de anomalías.',17);
edit('sh/i54bylor','Propuesta comercial: compra del sistema y acceso Base por 24 meses, con Premium opcional.',14);
const tb=p.resolve('tb/bm98jid4');
const rows=[['Concepto','Interior + 3D','Exterior + 3D','MultiZona 4'],['Zonas','1','1','4'],['Hardware',...['D6','D7','D8'].map(c=>money(v('Resumen',c)))],['Costo considerado',...['F6','F7','F8'].map(c=>money(v('Resumen',c)))],['Venta sin IVA',...['G6','G7','G8'].map(c=>money(v('Resumen',c)))],['Precio con IVA',...['I6','I7','I8'].map(c=>money(v('Resumen',c)))],['Resultado estimado¹',...['J6','J7','J8'].map(c=>money(v('Resumen',c)))]];
for(let r=0;r<rows.length;r++)for(let c=0;c<4;c++){
 tb.cells.set(r,c,rows[r][c]);tb.getCell(r,c).text.style={typeface:'Calibri',fontSize:19,color:r===0?'#FFFFFF':'#1B3A2B',bold:r===0||c===0,alignment:c===0?'left':'center',verticalAlignment:'middle'};
}
edit('sh/dcbud0ra','Precios propuestos en MXN por sistema',20);
edit('sh/zedcfa9g','Margen del modelo: 25 % sin IVA. Comisión: 3.5 % del precio con IVA.',18);
edit('sh/kzmdova1','¹ Modelo sin ensamble, pruebas, empaque, envío, instalación ni remuneración.\nResultado después de comisión y costos considerados, antes de ISR.',14);
const contributions=[v('Interior','B59'),v('Exterior','B59'),v('MultiZona 4','B67')];
edit('sh/id0fu50z',`Aporte por sistema: ${contributions.map(money).join(' / ')}, respectivamente.`,17);
edit('sh/m5gvmhwn','Inversión en molde y PCB',23);
edit('sh/0jydkreh',`Recuperación estimada: ${v('MultiZona 4','B73')} sistemas o ${v('MultiZona 4','B75').toFixed(2)} meses a 5 MultiZona/mes.`,18);
edit('sh/1k7edwv2','Asignación de inversión: $1,400 por sistema, calculada sobre un lote de 100 equipos.',18);
edit('sh/kfixwbe1','Equilibrio operativo: costos fijos mensuales divididos entre el aporte por sistema.\nEscenario MultiZona: recuperación de $140,000 de molde y PCB con el alcance de costos del modelo.',16);
const projection=p.resolve('tb/183ylg7e');
let recovered=0;for(let r=14;r<=25;r++)if(v('Proyección 12M','Q'+r)>=0){recovered=r-13;break;}
const proj=[['Resultado del escenario','Estimación'],['Sistemas vendidos en 12 meses','60'],['Ingresos de hardware sin IVA',money(v('Proyección 12M','G7'))],['Ingresos Premium sin IVA',money(v('Proyección 12M','G8'))],['Inversión en molde y PCB',money(v('Proyección 12M','B10'))],['Flujo acumulado estimado al mes 12',money(v('Proyección 12M','G9'))],['Primer mes con acumulado positivo','Mes '+recovered]];
for(let r=0;r<proj.length;r++)for(let c=0;c<2;c++){
 projection.cells.set(r,c,proj[r][c]);projection.getCell(r,c).text.style={typeface:'Calibri',fontSize:20,color:r===0?'#FFFFFF':'#1B3A2B',bold:r===0||c===0,alignment:c===0?'left':'center',verticalAlignment:'middle'};
}
edit('sh/mdonql4z','Supuestos: 30 % adopta Premium, 0 % de cancelación y $18/cliente/mes de costo.\nProyección antes de ISR, con el mismo alcance de costos mostrado en precios.',16);
// Mercado, estrategia de adopción e impacto esperado.
edit('sh/ydcnatkn','Mercado objetivo',23);
edit('sh/q5gb21kb','Instituciones educativas, CADER y centros de investigación agropecuaria.',17);
edit('sh/0bit8b2d','Aplicación por entorno',23);
edit('sh/1cru1g3y','Interior para ambientes protegidos. Exterior para campo. MultiZona para cuatro sectores de riego con una central.',17,{left:46.08,top:446,width:460.8,height:65});
edit('sh/p0ru503u','Acceso a información del cultivo desde web y celular.',17);
edit('sh/bu5cnqd8','Objetivo: facilitar el seguimiento y la respuesta del productor.',17);
edit('sh/kjytkvup','Objetivo: ajustar el uso de agua y fertilizante al cultivo.',17);
edit('sh/1o3ahwvq','Sensores IoT, modelos de IA y análisis de fotografías.',17);
edit('sh/wbih4b6d','Estrategia de venta directa y acompañamiento',25);
edit('sh/n69grmpw','1. Diagnóstico del cultivo',21);
edit('sh/250zy18b','Identificación del entorno, sistema de riego y necesidades del productor.',19);
edit('sh/o7ih0r6h','Demostración de telemetría, alertas y actuación sobre el riego.',19);
edit('sh/61kzalof','Selección de versión y alcance según las zonas, el cableado y la instalación.',19);
edit('sh/9gza9sze','Capacitación en la plataforma y acompañamiento de uso. Premium como servicio opcional.',19);
edit('sh/mdobedg3','Canal previsto: venta directa al productor. Vinculación potencial con agrónomos e instituciones.\nLa demostración y el acompañamiento forman parte de la estrategia de adopción.',16);
// Estrategia de PI: elementos y rutas propuestas, sin afirmar registros concedidos.
edit('sh/0f2lgnmp','11  Estrategia de protección',39);
edit('sh/b6d4f2lc','Ruta propuesta',10);
edit('sh/9sj65kn2','Ruta propuesta',10);
edit('sh/fit436ho','Ruta propuesta',10);
edit('sh/xw3q94ne','Integración física de energía solar, sensores y actuadores para monitoreo y control del cultivo.',18);
edit('sh/0nap8f6l','Firmware ESP32, backend e interfaces web y móvil. La estrategia contempla documentar y proteger el desarrollo de software del equipo.',18);
edit('sh/sfi58ryd','Nombre e identidad visual del sistema y su asistente agronómico. La estrategia contempla protección de marca para su comercialización.',18);
// La antigua lista de faltantes se convierte en una explicación del diseño MultiZona.
edit('sh/q50nydsj','12  MultiZona: una central, cuatro zonas',34);
edit('sh/bq9orito','Diseño compartido',24);
edit('sh/o3i5w3ad','Una central concentra los sensores de clima, la bomba de agua y las cuatro bombas peristálticas.\n\nCada zona incorpora un sensor de suelo y una electroválvula para el control del riego.',20);
edit('sh/p4r6p8by','Configuración del sistema',23);
edit('sh/21gnuts7','Carcasa por inyección y PCB personalizada. La arquitectura distribuye medición y control mediante RS485.',19);
edit('sh/32ponyts','Alcance de la configuración',24);
edit('sh/gzy5s3a1','4 zonas de riego\n4 sensores de suelo\n4 electroválvulas\n100 m de cable RS485\n\nConexiones protegidas y distribución hidráulica mediante manifold.\n\nCada zona representa un sector homogéneo del cultivo. La cobertura depende del trazado hidráulico y del cableado.',20);
// Cierre para exposición.
edit('sh/idgvmx8r','El lenguaje de tus plantas, en tus manos.',25);
edit('sh/kfidonqx','Monitoreo y control desde web y app móvil',18);
edit('sh/zi5c3y98','Tres versiones para uno o cuatro sectores de cultivo',18);
edit('sh/ehwvat8n','EBee IA conecta telemetría y análisis de fotografías',18);
edit('sh/c3e1gjyd','Sistemas desde $7,396.40 MXN con IVA',20);
// Notas centradas en exposición, fuentes y supuestos numéricos.
n(1,`${guide} ECultivo integra monitoreo, control y asistencia agronómica. Fuente técnica y visual: ECultivoCorreccion.pptx, material del equipo. Apoyo de IA: Codex para ajuste editorial y comprobación aritmética de los archivos proporcionados.`);
n(2,`${guide} Aplicación en producción primaria, dentro de Agronomía de precisión y Tecnologías Agropecuarias. Las imágenes ilustran riesgos del manejo del cultivo. La propuesta vincula la medición con decisiones de riego y nutrición.`);
n(3,`Fuente: ECultivoCorreccion.pptx, diapositiva 3. Capacidades descritas por el equipo: web, app móvil, telemetría, control y EBee con RAG y análisis de fotografías. ${book} Resumen A6:C8 y componentes por versión.`);
n(4,`Fuente: arquitectura del equipo en ECultivoCorreccion.pptx, diapositiva 4. ESP32, MQTT, Mosquitto, TimescaleDB, backend e interfaces web/móvil. ${book} Supuestos A31:A34. MultiZona considera RS485 cableado y 100 metros de cable.`);
n(5,`Fuente: ECultivoCorreccion.pptx, diapositiva 5, imágenes y descripción del equipo. La explicación se centra en las funciones del prototipo: alimentación solar con batería, telemetría y actuación física. ${book} Componentes de Interior, Exterior y MultiZona 4.`);
n(6,`${book} Resumen I6:I8; Modelo ingresos B6:B11, A21:H24. Interior ${money(v('Resumen','I6'))}, Exterior ${money(v('Resumen','I7'))}, MultiZona ${money(v('Resumen','I8'))}, con IVA. Premium 299 MXN/mes con IVA. Base por 24 meses según la propuesta comercial del equipo. Premium incorpora asesoría y análisis de fotografías según ECultivoCorreccion.pptx. Tarifas propuestas.`);
n(7,`${book} Resumen D6:K8; Interior y Exterior B31:B53; MultiZona 4 B39:B61. Costo considerado incluye hardware, servidor asignado, API y reserva de garantía. MultiZona agrega 1400 de inversión asignada por equipo. Precio = costo / ((1−0.25)/1.16−0.035). Resultado estimado = venta sin IVA − comisión − costo considerado. Alcance del modelo: ensamble, pruebas, empaque, envío, instalación y remuneración tienen costo cero en este escenario. El 25% es margen sobre los costos considerados, antes de ISR, no una utilidad neta integral.`);
n(8,`${book} Interior B58:B67; Exterior B58:B67; MultiZona 4 B66:B75. Aportes por sistema: ${contributions.map(money).join(', ')}. Equilibrio = redondeo hacia arriba de 3503.75/aporte. Los umbrales 2, 2 y 1 son escenarios alternativos. MultiZona: 140000/(7601.845327*5−3503.75) = 4.0573 meses. Unidades equivalentes 20.2866, redondeadas a 21. Inversión en molde y PCB únicamente. Lote de asignación: 100 equipos. Alcance económico según diapositiva de precios.`);
n(9,`${book} Proyección 12M B6:B10, G6:G10 y filas 14:25. Mezcla de 2 Interior, 2 Exterior y 1 MultiZona/mes. 60 sistemas/año. Hardware sin IVA ${money(v('Proyección 12M','G7'))}; Premium sin IVA ${money(v('Proyección 12M','G8'))}; flujo acumulado ${money(v('Proyección 12M','G9'))}. Recuperación en mes ${recovered}. Adopción Premium 30%, cancelación 0%, costo 18 MXN por cliente/mes. Promedio de 1.5 altas mensuales en el escenario. Fijos compartidos de 3503.75/mes se descuentan una sola vez. La inversión de molde/PCB se descuenta al inicio. Costos variables excluyen el servidor asignado y la inversión repartida para evitar doble conteo. El flujo corresponde al alcance de costos mostrado, antes de ISR.`);
n(10,`${guide} ${book} Resumen B6:C8; ROI cliente A21:H27. Mercado objetivo y posibles aliados corresponden a la estrategia comercial. Los objetivos de impacto son facilitar decisiones y ajustar insumos al estado del cultivo. Indicadores de evaluación: litros de agua, kg de fertilizante, horas de trabajo y minutos de respuesta. Se presentan objetivos, no porcentajes de ahorro medidos.`);
n(11,`${guide} Páginas 41–43. ${book} Modelo ingresos A21:H24. Estrategia propuesta de venta directa con diagnóstico, demostración, cotización y acompañamiento. La configuración comercial depende del número de zonas y las condiciones de instalación.`);
n(12,`${guide} Página 12. Fuente: rutas propuestas por el equipo en ECultivoCorreccion.pptx. La diapositiva describe una estrategia de protección de dispositivo, software e identidad comercial. Las rutas se presentan como propuestas, no como títulos concedidos.`);
n(13,`${book} MultiZona 4 A7:H34 y A79:A81; Supuestos D6:D8, D22:D27. Configuración: cuatro sensores de suelo, cuatro electroválvulas, 100 m de cable, una central y actuadores compartidos. La cobertura se define por sectores homogéneos y condiciones de cableado e hidráulica. Molde 100000 y diseño de PCB 40000 corresponden a inversión de esta configuración.`);
n(14,`ECultivo propone unir medición, control y asistencia agronómica en una plataforma para el productor. ${book} Resumen I6. Precio Interior propuesto desde 7396.40 MXN con IVA, con alcance de costos definido en la diapositiva de precios.`);
// Comprobación independiente de precios y flujos contra los resultados del Excel.
for(const [s,costCell,priceCell,gainCell] of [['Interior','B37','B48','B52'],['Exterior','B37','B48','B52'],['MultiZona 4','B45','B56','B60']]){
 const cost=v(s,costCell),price=cost/((1-.25)/1.16-.035),gain=price/1.16-price*.035-cost;
 if(Math.abs(price-v(s,priceCell))>1e-6||Math.abs(gain-v(s,gainCell))>1e-6)throw Error('Price mismatch '+s);
}
let cumulative=-140000;
for(let m=1;m<=12;m++)cumulative+=2*contributions[0]+2*contributions[1]+contributions[2]-3503.75+1.5*m*(299/1.16-299*.035-18);
if(Math.abs(cumulative-v('Proyección 12M','G9'))>1e-6||recovered!==9)throw Error('Projection mismatch');
const snapshot=await p.inspect({kind:'slide,textbox,table,notes',maxChars:1000000});
await fs.writeFile('revision/after.ndjson',snapshot.ndjson);
const visible=snapshot.ndjson.split('\n').filter(Boolean).map(JSON.parse).filter(r=>r.kind==='textbox').map(r=>r.text).join('\n');
if(/\bpendientes?\b|\bfaltan\b|por validar|sin validar|por cotizar|\bincompleto|sin registro acreditado|sin acuerdos|sin medir/i.test(visible))throw Error('Editorial residue');
const candidate=path.join(root,'.codex-deck-work/revision/candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidate);
await finalizePresentation({workspaceDir:root,candidatePath:candidate,finalPath:final,pythonExecutable:'C:/Users/tulio/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-bullet-geometry','--validate-heading-fit','--require-native-table-slide','7','--require-native-table-slide','9'],requiredNativeTableOwnerSlides:[7,9],explicitTotalSlideCount:14,fontPolicy:{basis:'reference',families:['Georgia','Calibri'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(root,'.codex-deck-work/revision/validation.json')});
const saved=await PresentationFile.importPptx(await FileBlob.load(final));
for(let i=0;i<14;i++){
 await fs.writeFile(`revision/final-${i+1}.png`,new Uint8Array(await (await saved.slides.items[i].export({format:'png',scale:1})).arrayBuffer()));
}
console.log('Final:',final,'Flow:',cumulative,'Recovery:',recovered);

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { FileBlob, PresentationFile } from '@oai/artifact-tool';
import { finalizePresentation } from 'file:///C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='C:/Users/tulio/Desktop/EcultivoCopia';
const source='C:/Users/tulio/Downloads/Presentacion_ECultivo_v2 (1).pptx';
const skill='C:/Users/tulio/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations';
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const originals=[...p.slides.items];
const records=(await fs.readFile('inspect.ndjson','utf8')).trim().split('\n').map(JSON.parse);
const styles=new Map();
for(let i=1;i<=10;i++)for(const e of JSON.parse(await fs.readFile(`before-${i}.json`,'utf8')).elements){
 const run=e.paragraphs?.flatMap(q=>q.runs??[]).find(r=>r.text?.trim());
 const r={};for(const k of ['fontSize','typeface','color','bold','italic'])if(run?.[k]!==undefined)r[k]=run[k];
 styles.set(e.aid,{...e.resolvedTextStyle,...r});
}
const green='#1B3A2B', pale='#F0F5F0', text='#526652', lime='#80C77C', teal='#278E7E';
function edit(id,value,size){const s=p.resolve(id);s.text=value;s.text.style={...styles.get(id),...(size?{fontSize:size}:{}),autoFit:'none'};return s;}
function t(s,value,x,y,w,h,size=20,color=text,bold=false,font='Calibri'){
 const q=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});
 q.text=value;q.text.style={fontSize:size,typeface:font,color,bold,verticalAlignment:'top',autoFit:'none',insets:{top:0,right:0,bottom:0,left:0}};return q;
}
async function page(after,title){const {slide:s}=await p.slides.insert({after,width:960,height:540});s.background.fill=pale;
 s.shapes.add({geometry:'rect',position:{left:0,top:0,width:960,height:106},fill:green,line:{fill:'none',width:0}});
 t(s,title,48,26,870,60,36,'#FFFFFF',true,'Georgia');return s;
}
function table(s,values,{x=48,y=155,w=864,h=280,widths,size=19}={}){
 const tb=s.tables.add({rows:values.length,columns:values[0].length,left:x,top:y,width:w,height:h,values,columnWidths:widths});
 tb.borders.assign({fill:'#D3E0D1',width:1,style:'solid'});
 for(let r=0;r<values.length;r++)for(let c=0;c<values[0].length;c++){
  const cell=tb.getCell(r,c);cell.fill=r===0?green:(r%2?'#FFFFFF':'#E7EFE5');
  cell.text.style={typeface:'Calibri',fontSize:size,bold:r===0||c===0,color:r===0?'#FFFFFF':green,alignment:c===0?'left':'center',verticalAlignment:'middle'};
 }
 return tb;
}
const guide='Fuente: Guía Soporte de Certamen de Proyectos, InnovaTecNM 2026, Etapa Regional, mayo 2026.';
const excel='Fuente: ECultivo_3_versiones_costos_y_equilibrio.xlsx.';
function notes(s,body){s.speakerNotes.textFrame.setText(body);}
// Portada y problema: alcance del proyecto sin afirmar resultados no medidos.
edit('sh/7qp4be9c','ETAPA REGIONAL 2026 · SECTOR AGROINDUSTRIAL');
edit('sh/utg3698n','Instituto Tecnológico de Colima · InnovaTecNM 2026');
edit('sh/fu94fe98','Monitoreo de suelo y microclima, control de riego y apoyo agronómico con IoT e IA.');
edit('sh/5sfepcfe','Conectividad IoT');edit('sh/sfqdkrep','Asistente EBee IA');
edit('sh/dgzetcfa','3');edit('sh/1cvuxc7e','versiones\ncosteadas');
edit('sh/ozy1ofad','01  Problema y aplicación',39);
edit('sh/b29kza94','Decisiones de riego sin medición',28);
edit('sh/a10jqpsj','En la producción primaria, la falta de medición dificulta ajustar el riego y la fertilización al estado del cultivo.',16);
edit('sh/w3i1sfa9','Área: Agronomía de precisión y Tecnologías Agropecuarias.\nMagnitud del problema: pendiente de validación en campo.',14);
edit('sh/nu58f2hs','Riego y fertilización sin registros comparables.',18);
edit('sh/do3q9szq','Riesgo de exceso de agua y fertilizante.',18);
notes(originals[1],`${guide} Páginas 10–11. Aplicación en producción primaria. Los materiales aportados no cuantifican productores afectados, pérdidas ni línea base local. Las fotografías son ilustraciones de la problemática, no evidencia de un piloto de ECultivo. Fuente del alcance: presentación original, diapositivas 2–4.`);
// Propuesta de valor y arquitectura.
edit('sh/d0jax03i','02  Propuesta de valor',39);
edit('sh/298ryl4v','Propuesta de innovación incremental: integrar medición, actuación y asesoría.',18);
edit('sh/m5cra54z','Dispositivo y control',23);
edit('sh/n6ls3alk','Sensores de suelo y microclima con ESP32. Una bomba de riego y cuatro peristálticas. Interior y Exterior atienden una zona. MultiZona plantea una central para cuatro zonas.',18);
edit('sh/83ulovat','Plataforma web',23);
edit('sh/v6l4jq94','Telemetría, historial y alertas en un panel. La integración busca apoyar decisiones de riego y fertilización. La ventaja frente a alternativas requiere comparación y pruebas.',18);
edit('sh/ja54na9g','EBee IA',23);
edit('sh/i9w3u58v','Asistente con contexto agronómico y datos del cultivo. Premium se propone como servicio opcional. Sus funciones adicionales y el interés de pago están por validar.',18);
notes(originals[2],`${guide} Páginas 10–11. ${excel} Resumen A6:C8, Modelo ingresos A21:H24. La clasificación incremental describe la propuesta de integración, no una novedad patentable demostrada. Benchmark de competidores, entrevistas y beneficios comparados pendientes.`);
edit('sh/0ba143al','03  Arquitectura del sistema',39);
edit('sh/ql8jytsj','ESP32 lee sensores y controla riego y dosificación. MQTT transmite datos a Mosquitto y TimescaleDB. Next.js muestra telemetría y alertas. MultiZona plantea RS485 cableado para cuatro zonas. Las tres versiones costeadas excluyen LoRa.',16);
edit('sh/3ihk3et8','ESP32, sensores y RS485.');
edit('sh/a5kr2xg3','Esquema de referencia del prototipo original.');
notes(originals[3],`${excel} Supuestos A31:A34 y componentes de Interior, Exterior y MultiZona 4. Software e imágenes: presentación original, diapositiva 4. Los diagramas representan la arquitectura de referencia; la integración física de cada configuración requiere prueba. No se acredita alcance inalámbrico LoRa.`);
// Prototipo: conservar imágenes y explicitar nivel de evidencia.
edit('sh/cf2tcr61','04  Prototipo y validación',39);
edit('sh/yhkbe1o7','PROTOTIPO PRESENTADO · TRL POR DOCUMENTAR',10);
edit('sh/l4bupwny','El diseño integra sensores, energía solar, batería y actuadores. El panel muestra telemetría y alertas. La autonomía y el desempeño en campo requieren mediciones.',17);
edit('sh/032tgr6d','Carcasa 3D: sellado pendiente. No acredita IP del sistema.',17);
edit('sh/n6dcr65o','Medir autonomía en horas y respuesta del riego en minutos.',17);
edit('sh/m5kbi1oj','Calibrar sensores y verificar caudal y dosificación.',17);
edit('sh/w32dkbuh','Registrar instrumento, unidades, repeticiones y resultados. TRL aún sin evidencia.',17);
notes(originals[4],`${guide} Páginas 5, 11–13 y 50. ${excel} ROI cliente A21:H27, Capacidad y riesgos A20:H23. Las imágenes proceden de la presentación original y no sustituyen una prueba funcional. No se aportan ensayos que permitan asignar TRL, autonomía continua o grado IP. El protocolo debe mostrar entrada medida, proceso y salida verificable.`);
// Modelo de ingresos.
edit('sh/zi98nu94','05  Modelo de ingresos',39);
edit('sh/87ipkzal','Venta de sistemas y suscripción opcional EBee IA',23);
edit('sh/7m98ru9g','INTERIOR · PRECIO DESDE');
edit('sh/oryp8fah','$8,769.96',57);
edit('sh/pc76hkr2','MXN con IVA · pago único');
edit('sh/h4bupgn6','Tres versiones: Interior, Exterior y MultiZona 4.\nBase prevista por 24 meses. El costo incorpora $432 de API por equipo.\nCondiciones de servicio por validar.',16);
edit('sh/47mt0b6x','MXN con IVA / cliente / mes');
edit('sh/j6dcr65c','Precio y funciones propuestos, aún por validar.\nCosto provisional de API y soporte: $18/mes.\nPremium requiere funciones distintas de Base para justificar el cobro.',16);
edit('sh/i54bylor','Precios preliminares. La suscripción es un supuesto comercial, no ingreso contratado.',14);
notes(originals[5],`${excel} Resumen I6:I8; Modelo ingresos B6:B13 y A21:H25. Premium: ingreso sin IVA 299/1.16 = 257.7586; comisión 10.465; costo provisional 18; aporte 229.2936 MXN por cliente/mes. API Base 432 por equipo y costo Premium 18 por mes aparecen separados en el modelo. Validar funciones y consumo para evitar doble conteo. No hay precio confirmado de mantenimiento.`);
// Nueva comparación de las tres versiones.
const pricing=await page(originals[5],'06  Precios por versión');
t(pricing,'Estimaciones en MXN por sistema',48,122,860,30,20);
table(pricing,[['Concepto','Interior + 3D','Exterior + 3D','MultiZona 4'],['Zonas','1','1','4'],['Hardware','$3,291.78','$5,700.62','$12,696.27'],['Costo completo¹','$5,363.28','$7,844.39','$18,009.91'],['Venta sin IVA','$7,560.31','$11,057.78','$25,387.52'],['Precio con IVA','$8,769.96','$12,827.02','$29,449.53'],['Ganancia antes de ISR²','$1,890.08','$2,764.44','$6,346.88']],{y:160,h:285,widths:[252,204,204,204],size:19});
t(pricing,'Margen: 25 % de la venta sin IVA. Comisión: 3.5 % del precio con IVA.',48,458,864,28,18,green,true);
t(pricing,'¹ Incluye costos operativos asignados. ² Después de comisión y costo completo.\nRemuneración del equipo: $0 pendiente de definir. Instalación de Interior y Exterior: $0.',48,490,864,44,14);
notes(pricing,`${excel} Resumen D6:K8; Interior B31:B53; Exterior B31:B53; MultiZona 4 B39:B61; Supuestos B9:D24. Precio final = costo completo / ((1−0.25)/1.16−0.035). Costo completo asigna servidor a 5 ventas/mes y MultiZona asigna 140000/100 = 1400 por sistema por molde y PCB. Reserva de garantía 3% del hardware. Ganancia = venta sin IVA − comisión − costo completo. Costos estimados, sin cotizaciones vigentes adjuntas. IVA del 16% tomado del Excel como supuesto, sin dictamen fiscal.`);
// Equilibrio usando los paneles originales.
edit('sh/dcbud0ra','07  Equilibrio e inversión',39);
edit('sh/kzmdova1','Equilibrio operativo mensual',23);
edit('sh/l0vuh0rm','Costos fijos: $3,503.75 MXN/mes en cada escenario independiente.',17);
edit('sh/eh0ba1sr','Ventas mínimas: 2 Interior, 2 Exterior o 1 MultiZona al mes.',19);
edit('sh/fi9c369c','Aporte por sistema: $2,590.83 / $3,465.19 / $8,447.63, respectivamente.',17);
edit('sh/xcz2l03q','Inversión conocida MultiZona',23);
edit('sh/cbq1sv25','$140,000 MXN: molde $100,000 y diseño de PCB $40,000.',20);
edit('sh/n6x0fqlo','Recuperación estimada: 19 sistemas o 3.61 meses a 5 MultiZona/mes.',18);
edit('sh/25ojml43','Pilotos, calibración, herramientas, inventario y capital de trabajo: por cotizar.',17);
edit('sh/f2d0b6lc','Cubrir la operación no equivale a recuperar la inversión. Los $0 de inversión de Interior y Exterior solo excluyen molde y PCB. La inversión total de arranque sigue incompleta.',16);
notes(originals[6],`${excel} Interior B58:B67, Exterior B58:B67 y MultiZona 4 B66:B75. Equilibrio = techo(fijos/aporte). Aporte = venta sin IVA − comisión − costo variable. Inversión inicial B6:B23. Recuperación exclusiva MultiZona: 140000/(8447.6305*5−3503.75)=3.6144 meses, 18.0718 unidades equivalentes redondeadas a 19. No sumar los tres umbrales ni confundir este escenario con la mezcla 2/2/1 de la siguiente diapositiva. Interior/Exterior aún necesitan recursos de arranque no cotizados.`);
const projection=await page(originals[6],'08  Proyección de 12 meses');
t(projection,'Escenario de planeación: 2 Interior + 2 Exterior + 1 MultiZona al mes',48,122,864,32,20,green,true);
table(projection,[['Resultado del escenario','Estimación'],['Sistemas vendidos en 12 meses','60'],['Ingresos de hardware sin IVA','$751,484.39'],['Ingresos Premium sin IVA','$30,157.76'],['Inversión inicial provisional','$140,000.00'],['Flujo neto acumulado al mes 12','$91,498.45'],['Primer mes con acumulado positivo','Mes 8']],{y:166,h:290,widths:[590,274],size:20});
t(projection,'Supuestos: 30 % adopta Premium, 0 % de cancelación y $18/cliente/mes de costo.\nCapacidad y ventas sin validar. Antes de ISR, remuneración y gastos aún no cotizados.',48,477,864,51,16);
notes(projection,`${excel} Proyección 12M B6:B10, G6:G10, filas 14:25; Modelo ingresos B6:B16. Valores esperados de Premium (1.5 nuevos por mes) son una media del escenario, no clientes reales fraccionados. Mes 7 acumulado −10978.1946, mes 8 +8829.2536. Modelo resta inversión de 140000 al inicio y usa costos variables excluyendo inversión repartida y servidor asignado, para evitar restarlos dos veces. Fijos compartidos 3503.75/mes una sola vez. El flujo no es utilidad contable ni ROI del cliente. Fuentes de financiamiento y capital de trabajo pendientes.`);
// Segmentos e impacto: resultados esperados frente a mediciones.
edit('sh/g72x4zyd','09  Mercado e impacto',39);
edit('sh/6h0fypgb','Cliente inicial propuesto',23);
edit('sh/tkby9kzm','Invernaderos, viveros y pequeños productores con riego controlable.',18);
edit('sh/je9g3ahk','Usuario y comprador',23);
edit('sh/id0fu50z','Operador o agrónomo usa el sistema. Productor o administrador decide la compra.',18);
edit('sh/98rehwve','Aliados potenciales',23);
edit('sh/m5gvmhwn','Instituciones educativas, CADER y centros de investigación. Sin acuerdos acreditados.',17);
edit('sh/0jydkreh','Validación comercial pendiente',22);
edit('sh/1k7edwv2','Faltan entrevistas, cartas de interés y pilotos documentados. El tamaño de mercado y la disposición de pago siguen por validar.',17);
edit('sh/lgbepgvm','Evaluar facilidad de uso y capacitación del productor.',17);
edit('sh/7u5w765k','Medir horas de trabajo y tiempos de respuesta.',17);
edit('sh/5sne5wne','Sustentabilidad',22);
edit('sh/kredcr6t','Comparar agua (L) y fertilizante (kg) con línea base.',17);
edit('sh/x4ne1wni','IoT e IA. Ahorros y ROI del cliente aún sin medir.',17);
notes(originals[7],`${guide} Páginas 10–11 y 41. ${excel} Modelo ingresos A30:D33; ROI cliente A9:H27; Evidencias filas 14–15. Segmento y roles propuestos para validación, sin presentarlos como hallazgos. Ceros del ROI significan ausencia de evidencia, no retorno igual a cero. Impacto esperado: eficiencia de insumos y tiempo, sin porcentajes demostrados.`);
const commercial=await page(originals[7],'10  Adopción y comercialización');
t(commercial,'Ruta propuesta para el primer cliente',48,128,850,35,25,green,true,'Georgia');
const steps=[['1. Selección del piloto','Invernadero o vivero con riego medible. Identificar usuario, comprador y problema prioritario.'],['2. Demostración y prueba','Comparar consumo y desempeño con una línea base. Registrar comentarios y barreras de uso.'],['3. Cotización y decisión','Elegir versión, distancia de cableado y alcance de instalación. Confirmar precio y condiciones.'],['4. Instalación y seguimiento','Capacitar al operador y medir uso. Ofrecer Premium solo con funciones adicionales definidas.']];
steps.forEach(([a,b],i)=>{t(commercial,a,48,180+i*70,265,55,21,green,true);t(commercial,b,330,180+i*70,578,60,19);});
t(commercial,'Canal inicial: venta directa. Aliados a gestionar: agrónomos, CADER e instituciones.\nBarreras: inversión, conectividad, confianza en mediciones y aprendizaje. No hay ventas acreditadas.',48,472,864,57,16);
notes(commercial,`${guide} Páginas 41–43. ${excel} Modelo ingresos A21:H25, A30:D33; Capacidad y riesgos A23:H25. Esta ruta es una propuesta comercial para validar. No se acreditan pilotos contratados, distribuidores ni convenios. El cliente decidiría tras una demostración, validación técnica y cotización. Registrar hallazgo, cambio aplicado y evidencia por entrevista o piloto.`);
// PI: registrar estado real sin prometer protección.
edit('sh/0b65obm9','11  Propiedad intelectual',39);
edit('sh/bih4na5w','Por evaluar');
edit('sh/ah8nu54b','Dispositivo físico',24);
edit('sh/oza1gfyh','Ruta propuesta: modelo de utilidad ante IMPI',14);
edit('sh/p0ji9kf2','Integración de energía, sensores y actuadores. Falta búsqueda de anterioridades y análisis de novedad. Sin solicitud o registro acreditado.',17);
edit('sh/do3id4fy','Por documentar');
edit('sh/qlcjipgn','Software',24);
edit('sh/bml0buxs','Ruta propuesta: programa de cómputo ante INDAUTOR',14);
edit('sh/0ru1ozyp','Firmware, backend y plataforma. Pendientes: autoría, titularidad, licencias de terceros y documentación de la solicitud. Sin registro acreditado.',17);
edit('sh/76h0zup8','Por verificar');
edit('sh/ml8j6p8n','Marca ECultivo y EBee',24);
edit('sh/hcji5o7a','Ruta propuesta: búsqueda y registro ante IMPI',14);
edit('sh/wba1cjqp','Verificar disponibilidad y documentar la búsqueda. Costos, solicitud y comprobantes pendientes. No se declara protección concedida.',17);
notes(originals[8],`${guide} Página 12. ${excel} Inversión inicial fila 13; Capacidad y riesgos fila 27. Presentación original diapositiva 9 identifica rutas de protección, pero no incluye búsquedas, folios ni comprobantes. Las figuras son propuestas sujetas a análisis profesional y no una conclusión de registrabilidad.`);
const scaling=await page(originals[8],'12  Avance y condiciones de escala');
t(scaling,'Evolución del modelo',48,125,420,38,24,green,true,'Georgia');
t(scaling,'Antes: un equipo y precio de $4,220.08.\nAhora: tres versiones con IVA, comisiones, garantía y costos operativos.\n\nInterior y Exterior usan carcasa 3D. MultiZona contempla PCB y molde. Se retiró LoRa del costo.',48,179,411,185,20);
t(scaling,'Próximo paso: piloto medido',48,378,420,38,23,green,true,'Georgia');
t(scaling,'Vincular cada mejora técnica con una prueba, fecha y resultado. TRL y avance físico pendientes de evidencia.',48,424,409,80,19);
t(scaling,'Capacidad y riesgos abiertos',505,125,410,38,24,green,true,'Georgia');
t(scaling,'5 sistemas/mes es una meta, no capacidad probada. Faltan horas de ensamble, pruebas e instalación.\n\nSellado y calibración: ensayos y trazabilidad.\nInternet y API: probar modo local y límites.\nSuministro: cotizaciones y segundo proveedor.\nNormatividad: determinar requisitos aplicables.\nEquipo: definir remuneración y responsables.',505,179,402,305,19);
notes(scaling,`${guide} Páginas 11–13 y 42–43. ${excel} Supuestos A31:A35; Capacidad y riesgos A6:F14 y A20:H27; Evidencias B23:B25 (0 de 10 con fecha, 0 de 10 con archivo/enlace). Antes corresponde al material original aportado, no a una fecha de construcción verificada. Las mejoras de costo no prueban implementación física. Plan de implementación propuesto: completar cotizaciones, medir capacidad, probar sellado y calibración, ejecutar piloto, documentar madurez y revisar normatividad. No se acreditan certificaciones o aprobaciones.`);
// Cierre.
edit('sh/ydcnatkn','Siguiente paso: validar en campo.',26);
edit('sh/kzu5c32t','Tres versiones costeadas según el entorno y las zonas',18);
edit('sh/725onyl4','Modelo económico preliminar con supuestos explícitos',18);
edit('sh/m1cnetkj','Pilotos para demostrar ahorro, desempeño y adopción',18);
edit('sh/s7yt4b21','Escalamiento sujeto a evidencia y capacidad operativa',18);
edit('sh/e9gb61k7','Regional 2026');
notes(originals[9],`${guide} Páginas 4–5, 13 y 41–43. Síntesis: existe un modelo económico y una propuesta técnica. Aún falta acreditar validación del cliente, ensayos, TRL, protección intelectual y capacidad operativa. Esta presentación de apoyo no sustituye la memoria técnica, el plan inicial ni los videos exigidos. El video pitch de la guía dura 2.5–3 minutos y el del prototipo 4–6 minutos, con reglas específicas.`);
notes(originals[0],`${guide} ${excel} Resumen A6:M8. Material de apoyo para la etapa regional, Sector Agroindustrial. Declaración de apoyo con IA: Codex se utilizó para organizar contenido, ajustar redacción y contrastar cifras de los archivos entregados. No se generaron resultados experimentales. La revisión y validación del contenido por el equipo y sus asesores sigue pendiente.`);
await fs.writeFile('after-inspect.ndjson',(await p.inspect({kind:'slide,textbox,table,notes',maxChars:1000000})).ndjson);
await (await PresentationFile.exportPptx(p)).save(path.join(root,'.codex-deck-work/candidate.pptx'));
for(let i=0;i<p.slides.items.length;i++){
 await fs.writeFile(`after-${i+1}.png`,new Uint8Array(await (await p.slides.items[i].export({format:'png',scale:1})).arrayBuffer()));
 await fs.writeFile(`after-${i+1}.json`,await (await p.slides.items[i].export({format:'layout'})).text());
 console.log('Rendered',i+1);
}
await finalizePresentation({workspaceDir:root,candidatePath:path.join(root,'.codex-deck-work/candidate.pptx'),finalPath:path.join(root,'output/presentacion/ECultivo_Regional_2026_ajustada.pptx'),pythonExecutable:'C:/Users/tulio/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-bullet-geometry','--validate-heading-fit','--require-native-table-slide','7','--require-native-table-slide','9'],requiredNativeTableOwnerSlides:[7,9],explicitTotalSlideCount:14,fontPolicy:{basis:'reference',families:['Georgia','Calibri'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(root,'.codex-deck-work/validation.json')});
console.log('DONE');

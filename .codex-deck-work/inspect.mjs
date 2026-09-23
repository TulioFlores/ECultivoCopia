import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from '@oai/artifact-tool';
const p=await PresentationFile.importPptx(await FileBlob.load('C:/Users/tulio/Downloads/Presentacion_ECultivo_v2 (1).pptx'));
await fs.writeFile('inspect.ndjson',(await p.inspect({kind:'slide,textbox,image,table,chart,layout',maxChars:1000000})).ndjson);
console.log('Imported',p.slides.items.length,'masters',p.masters.items.length);
for(let i=0;i<p.slides.items.length;i++){
 const s=p.slides.items[i];
 await fs.writeFile(`before-${i+1}.png`,new Uint8Array(await (await s.export({format:'png',scale:1})).arrayBuffer()));
 await fs.writeFile(`before-${i+1}.json`,await (await s.export({format:'layout'})).text());
 console.log('Rendered',i+1);
}

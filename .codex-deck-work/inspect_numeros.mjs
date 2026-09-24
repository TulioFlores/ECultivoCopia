import fs from 'node:fs/promises';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
const p=await PresentationFile.importPptx(await FileBlob.load('../output/presentacion/ECultivo_Regional_2026_Jurado.pptx'));
await fs.mkdir('numeros',{recursive:true});
await fs.writeFile('numeros/inspect.ndjson',(await p.inspect({kind:'slide,textbox,table,notes,layout',maxChars:1000000})).ndjson);
for(let i=0;i<p.slides.items.length;i++){
 const s=p.slides.items[i];
 await fs.writeFile(`numeros/before-${i+1}.png`,new Uint8Array(await (await s.export({format:'png',scale:1})).arrayBuffer()));
 await fs.writeFile(`numeros/before-${i+1}.json`,await (await s.export({format:'layout'})).text());
}
console.log('Slides:',p.slides.items.length);


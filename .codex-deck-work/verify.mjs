import fs from 'node:fs/promises';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
const p=await PresentationFile.importPptx(await FileBlob.load('../output/presentacion/ECultivo_Regional_2026_ajustada.pptx'));
for(let i=0;i<p.slides.items.length;i++){
 await fs.writeFile(`final-${i+1}.png`,new Uint8Array(await (await p.slides.items[i].export({format:'png',scale:1})).arrayBuffer()));
}
console.log('Final rendered:',p.slides.items.length);
const data=JSON.parse(await fs.readFile('excel.json','utf8'));
function v(s,c){for(const r of data[s])if(r[c])return r[c].value;throw new Error(c);}
let contribution=[];
for(const [s,off] of [['Interior',0],['Exterior',0],['MultiZona 4',8]]){
 const cost=v(s,`B${42+off}`),price=cost/((1-.25)/1.16-.035);
 const gain=price/1.16-price*.035-cost;
 if(Math.abs(price-v(s,`B${48+off}`))>1e-7||Math.abs(gain-v(s,`B${52+off}`))>1e-7)throw new Error(s+' price');
 const c=price/1.16-price*.035-v(s,`B${58+off}`);contribution.push(c);
 console.log(s,price.toFixed(2),gain.toFixed(2),'equilibrium',Math.ceil(3503.75/c));
}
let cumulative=-140000,month;
for(let m=1;m<=12;m++){
 cumulative+=2*contribution[0]+2*contribution[1]+contribution[2]-3503.75+1.5*m*(299/1.16-299*.035-18);
 if(!month&&cumulative>=0)month=m;
}
if(Math.abs(cumulative-v('Proyección 12M','G9'))>1e-6||month!==8)throw new Error('Projection mismatch');
console.log('Projection verified',cumulative.toFixed(2),'recovery month',month);

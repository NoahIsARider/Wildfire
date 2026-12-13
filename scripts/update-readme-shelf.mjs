import {readFile,writeFile} from 'node:fs/promises';
import {books} from '../src/books.mjs';
const file='README.md',text=await readFile(file,'utf8'),escape=value=>String(value).replaceAll('|','\\|');
const rows=books.map(book=>`| *${escape(book.title)}*${book.id==='blackball'?' †':''} | ${escape(book.id==='blackball'?'Federico García Lorca — provisional source identification':book.author)} |`);
const shelf=['<!-- literary-shelf:start -->','<details>','<summary>Browse all 33 literary touchstones</summary>','','| Work | Author |','|---|---|',...rows,'','† The precise intended text of *The Black Ball* remains provisional. The snowy lodge chapter and all playable incidents are original. See the reference register for this distinction.','','</details>','<!-- literary-shelf:end -->'].join('\n');
if(!text.includes('<!-- literary-shelf:start -->'))throw new Error('Missing literary shelf marker');
await writeFile(file,text.replace(/<!-- literary-shelf:start -->[\s\S]*?<!-- literary-shelf:end -->/,shelf));
console.log(`Updated the README shelf from ${books.length} source records.`);

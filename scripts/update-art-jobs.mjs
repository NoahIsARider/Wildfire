import {readFile,writeFile} from 'node:fs/promises';
const incoming=JSON.parse(await readFile(process.argv[2],'utf8'));
const file='art-source/v3/jobs.json';
const jobs=JSON.parse(await readFile(file,'utf8'));
for(const job of incoming){if(!job.source||job.status!=='generated')throw new Error('Incomplete generation record: '+job.id);const index=jobs.findIndex(j=>j.id===job.id);if(index<0)jobs.push(job);else jobs[index]=job;}
await writeFile(file,JSON.stringify(jobs,null,2));
console.log(`Recorded ${incoming.length} generated jobs; cropping, integration and review remain separate.`);

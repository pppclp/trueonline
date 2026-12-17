import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { zipSync } from 'fflate';

const entries = {};
async function add(path) {
  const contents=await readdir(path,{withFileTypes:true}).catch(error=>{
    if(error.code==='ENOTDIR')return null;
    throw error;
  });
  if(contents===null){entries['trueonline-home-match/'+path]=new Uint8Array(await readFile(path));return}
  for(const child of contents)await add(join(path,child.name));
}
const files=['public','src','scripts','README.md','JOURNEY.md','COMMERCIAL.md','QA.md','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts','.gitignore'];
for(const file of files)await add(file);
await writeFile('dist/TrueOnline_React_Source.zip',zipSync(entries,{level:6}));

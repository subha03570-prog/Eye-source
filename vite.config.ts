import {defineConfig, type Plugin} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import notices from './scripts/dependency-notices.json'

// Some published packages include SPDX identifiers but omit the licence files.
// Include the upstream notices in both on-disk editions before the offline hash is computed.
function completeNotices():Plugin {
 return {
  name:'eye-dependency-notices',
  apply:'build',
  writeBundle({dir}){
   if(!dir)throw Error('Missing build directory for licence output')
   const path=join(dir,'THIRD_PARTY_LICENSES.md')
   const original=readFileSync(path,'utf8')
   const version=JSON.parse(readFileSync('node_modules/firebase/package.json','utf8')).version
   if(!notices.firebase.url.includes('firebase%40'+version+'/'))throw Error('Recheck Firebase notices for '+version)
   const labels={firebase:'Firebase JavaScript SDK',katex:'KaTeX fonts'}
   const additions=(Object.keys(notices) as (keyof typeof notices)[]).map(key=>{
    const entry=notices[key]
    if(createHash('sha256').update(entry.notice).digest('hex')!==entry.noticeHash)throw Error('Notice digest changed for '+key)
    return '## '+labels[key]+'\n\n[Upstream licence]('+entry.url+')\n\n'+entry.notice
   })
   writeFileSync(path,[original.trimEnd(),...additions].join('\n\n'))
  }
 }
}

export default defineConfig({
 plugins:[react(),tailwind(),completeNotices()],
 server:{host:'127.0.0.1'},
 preview:{host:'127.0.0.1'},
 build:{license:{fileName:'THIRD_PARTY_LICENSES.md'},chunkSizeWarningLimit:1100}
})

import fs from 'node:fs'
import crypto from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {COMPATIBILITY,patchUI,patchSettings,adaptRuneHTML} from '../opencode-fnos/app/gateway/server.mjs'
const root=new URL('../.build/upstream-ui/',import.meta.url)
const checked=[]
try {
  if (process.argv.includes('--rune')) {
    const rune = COMPATIBILITY.rune
    const folder = new URL('../.build/upstream-rune/', import.meta.url)
    const boot = fs.readFileSync(new URL('.'+rune.entry, folder))
    if (crypto.createHash('sha256').update(boot).digest('hex') !== rune.sha256) throw new Error('Unexpected Rune boot module')
    adaptRuneHTML(fs.readFileSync(new URL('index.html', folder), 'utf8'))
    const syntax = spawnSync(process.execPath, ['--input-type=module','--check'], {input:boot})
    if (syntax.status !== 0) throw new Error('Rune boot module syntax check failed')
    checked.push({role:'rune-entry',path:rune.entry,sha256:rune.sha256,size:boot.length,checks:['sha256','html entry','syntax']})
  } else for(const item of [{path:COMPATIBILITY.entry,role:'entry',...COMPATIBILITY.ui},...COMPATIBILITY.settings]) {
    const source=fs.readFileSync(new URL('.'+item.path,root))
    const output=item.role==='entry'?patchUI(source,item.path):patchSettings(source,item.path)
    const syntax=spawnSync(process.execPath,['--input-type=module','--check'],{input:output,encoding:'utf8'})
    if(syntax.status!==0)throw new Error('Patched module syntax failed: '+item.role+' '+item.path+' '+syntax.stderr)
    checked.push({role:item.role,path:item.path,sha256:item.sha256,size:item.size,checks:['sha256','size','unique anchors','patched syntax']})
  }
  const version = process.argv.includes('--rune') ? COMPATIBILITY.rune.server : COMPATIBILITY.server
  process.stdout.write(JSON.stringify({version,passed:true,resources:checked},null,2)+'\n')
} catch(error) {
  process.stderr.write(JSON.stringify({passed:false,message:error.message,...error.details})+'\n')
  process.exitCode=1
}

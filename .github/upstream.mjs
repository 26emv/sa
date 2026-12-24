// Match every redistributed package file, including all license texts, against a pinned npm archive.
import {execFileSync} from 'node:child_process'
import {readFileSync, mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const {packages,files}=JSON.parse(readFileSync('assets.json'))
const temp=mkdtempSync(join(tmpdir(),'arena-notices-'))
try{
  const specs=Object.values(packages).map(x=>x.package)
  for(const name of specs)assert(/^(?:@[a-z-]+\/)?[a-z0-9-]+@\d+\.\d+\.\d+$/.test(name))
  execFileSync('npm',['pack','--ignore-scripts','--silent','--fetch-retries=1','--pack-destination',temp,...specs])
  for(const [name,pkg] of Object.entries(packages)){
    assert(/^[a-z0-9.-]+\.tgz$/.test(name))
    const path=join(temp,name)
    assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),pkg.sha256,'Changed archive '+name)
    const extract=file=>execFileSync('tar',['-xOf',path,'--',file])
    const meta=JSON.parse(extract('package/package.json'))
    assert.equal(meta.name+'@'+meta.version,pkg.package)
    assert.equal(meta.license,pkg.license)
    for(const [file,entry] of Object.entries(files)){
      if(entry.source===name)assert(readFileSync('dist/assets/'+file).equals(extract(entry.upstream)),'Upstream mismatch '+file)
    }
    console.log('Matched',pkg.package,pkg.license)
  }
}finally{rmSync(temp,{recursive:true,force:true})}

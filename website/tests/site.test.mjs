import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build,defaultOutput,validateMetadata,safePath,baseURL,pagePaths} from '../build.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const original=await readFile(join(root,'adapters/metadata.json'));
const metadata=JSON.parse(original);
await build();

test('metadata endpoint preserves every source byte and all six entries',async()=>{
  assert.deepEqual(await readFile(join(defaultOutput,'metadata.json')),original);
  assert.deepEqual(validateMetadata(metadata),[]);
  assert.equal(metadata.adapters.length,6);
  assert.equal(metadata.schemaVersion,1);
});
test('metadata validation rejects malformed entries and traversal paths',()=>{
  assert.ok(validateMetadata(null).length);
  for(const mutate of [m=>m.schemaVersion=2,m=>m.updated='2026-02-31',m=>m.adapters.push(m.adapters[0]),m=>m.adapters[0].path='../secrets',m=>m.adapters[0].entry='/tmp/run',m=>m.adapters[0].platforms=[],m=>m.adapters[0].commands=[null],m=>m.adapters[0].repo='https://other.invalid/repo.git']){
    const m=structuredClone(metadata);mutate(m);assert.ok(validateMetadata(m).length);
  }
  for(const path of ['../secret','/absolute','a/../b','a//b','a/./b','a\\b','a/%2e%2e/b','a\0b'])assert.equal(safePath(path),false,path);
  assert.equal(safePath('adapters/linux-nftables'),true);
});
test('catalog is readable without scripts and keeps every scaffold README',async()=>{
  const html=await readFile(join(defaultOutput,'index.html'),'utf8');
  assert.match(html,/All six adapter folders currently contain scaffold READMEs/);
  assert.doesNotMatch(withoutAppearance(html),/<script(?! type="application\/ld\+json")\b|<iframe\b|\son[a-z]+\s*=/i);
  for(const a of metadata.adapters){
    assert.ok(html.includes(`id="${a.id}"`));assert.ok(html.includes(a.name));
    assert.deepEqual(await readFile(join(defaultOutput,'readmes',a.id+'.md')),await readFile(join(root,a.path,'README.md')));
    for(const cmd of a.commands)assert.ok(html.includes(cmd));
  }
  assert.ok(html.includes('no executable artifact is included'));
});
test('project record uses catalog identity and no invented umbrella release',async()=>{
  const record=JSON.parse(await readFile(join(defaultOutput,'opp.json'),'utf8'));
  assert.equal(record.opp_version,'0.3');assert.equal(record.type,'opp/project');
  assert.equal(record.id,'urn:opp:project:nextera-one:openexecution');
  assert.equal(record.payload.links.home,baseURL);
  assert.equal(record.payload.links.source,'https://github.com/nextera-one/openexecution');
  assert.equal(record.payload.license,'MIT');assert.equal(record.payload.license_scope,'project');
  assert.equal(record.version,undefined);assert.equal(record.released,undefined);
});
test('subroot links and canonical URLs resolve only to published catalog files',async()=>{
  for(const path of pagePaths){
    const html=await readFile(join(defaultOutput,path,'index.html'),'utf8');
    assert.ok(html.includes(`href="${baseURL}${path}"`));
    assert.match(html,/<a class="skip" href="#main">/);
    assert.match(html,/<link rel="https:\/\/opp.openat.nextera.one\/relations\/project\/" type="application\/json" href="\/adapters\/opp.json">/);
    assert.doesNotMatch(withoutAppearance(html),/<script(?! type="application\/ld\+json")\b|<iframe\b/i);
    for(const [,url] of html.matchAll(/(?:href|src)="(\/adapters\/[^"#]*)"/g)){
      const target=join(defaultOutput,new URL(url,baseURL).pathname.slice('/adapters/'.length));
      assert.ok(await stat(target).catch(()=>null),`${url} on ${path}`);
    }
  }
});
test('manifest pins provenance and lists only public static files with matching hashes',async()=>{
  const manifest=JSON.parse(await readFile(join(defaultOutput,'manifest.json'),'utf8'));
  assert.equal(manifest.repository,'nextera-one/openexecution');
  assert.equal(manifest.audited_source_commit,'e47bf54cd8bad92f6df44536707e93877a6a9859');
  assert.match(manifest.catalog_site_commit,/^[a-f0-9]{40}$/);
  assert.equal(manifest.source_files.length,7);
  assert.deepEqual(manifest.files.map(x=>x.path),manifest.files.map(x=>x.path).sort());
  assert.equal(new Set(manifest.files.map(x=>x.path)).size,manifest.files.length);
  const actual=[];
  async function walk(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){const name=prefix+e.name;if(e.isDirectory())await walk(join(dir,e.name),name+'/');else actual.push(name);}}
  await walk(defaultOutput);
  assert.deepEqual(actual.filter(x=>x!=='manifest.json').sort(),manifest.files.map(x=>x.path));
  for(const f of manifest.files){assert.ok(safePath(f.path));assert.ok(!f.path.includes('.git'));assert.equal(createHash('sha256').update(await readFile(join(defaultOutput,f.path))).digest('hex'),f.sha256);}
  for(const f of manifest.source_files)assert.equal(createHash('sha256').update(await readFile(join(root,f.path))).digest('hex'),f.sha256);
});
test('builder rejects output targets outside the catalog directory',async()=>{
  await assert.rejects(build(join(root,'adapters')),/Website output must be build\/website/);
});

function withoutAppearance(html){
 assert.match(html,/data-theme="light"/);assert.match(html,/data-reading="false"/);
 assert.equal((html.match(/data-openat-theme(?=\s|>)/g)||[]).length,1);
 assert.equal((html.match(/data-openat-reading(?=\s|>)/g)||[]).length,1);
 assert.equal((html.match(/data-openat-js-notice/g)||[]).length,1);
 assert.match(html,/<body\b[^>]*>\s*<div class="openat-js-note" data-openat-js-notice role="note">/);
 assert.ok(html.includes('<span aria-hidden="true">⚠️</span>'));
 return html.replace(/<script data-openat-reading-script src="\/(?:adapters\/)?openat-reading\.js\?v=[a-f0-9]{12}"><\/script>/g,'');
}

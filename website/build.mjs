import {applyStaticReadingUI,copyStaticReadingStyles} from './reading/scripts/static-reading-ui.mjs';
import {copyReadingAssets} from './reading/scripts/reading-ui.mjs';
import {pageMetadata} from './seo.mjs';
import {copyFile,mkdir,readFile,writeFile,rm,lstat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
export const defaultOutput=join(root,'build/website');
export const baseURL='https://idel.openat.nextera.one/adapters/';
export const pagePaths=['','spec/','history/','license/'];
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const sha=value=>createHash('sha256').update(value).digest('hex');
const repo='nextera-one/openexecution';
const appearanceStyleHash=createHash('sha256').update(await readFile(join(join(root,'website'),'site.css'))).digest('hex').slice(0,12);
export function safePath(value){
  return typeof value==='string' && /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(value) && value.split('/').every(p=>p!=='.'&&p!=='..');
}
export function validateMetadata(data){
  const errors=[];
  if(!data||typeof data!=='object'||Array.isArray(data))return ['Metadata must be an object'];
  if(data.schemaVersion!==1)errors.push('Expected schemaVersion 1');
  if(typeof data.updated!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.updated)||!Number.isFinite(Date.parse(data.updated))||new Date(data.updated).toISOString().slice(0,10)!==data.updated)errors.push('Expected a valid metadata updated date');
  if(data.repo!==`https://github.com/${repo}.git`)errors.push('Unexpected source repository');
  if(!Array.isArray(data.adapters)||data.adapters.length===0)return [...errors,'Expected adapter entries'];
  const ids=new Set();
  for(const item of data.adapters){
    if(!item||typeof item!=='object'||Array.isArray(item)){errors.push('Adapter must be an object');continue;}
    if(typeof item.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)||ids.has(item.id))errors.push('Invalid or duplicate adapter id');
    ids.add(item.id);
    for(const key of ['name','version','summary','description','trust'])if(typeof item[key]!=='string'||!item[key].trim())errors.push(`Missing adapter ${key}`);
    if(typeof item.version==='string'&&!/^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$/.test(item.version))errors.push('Invalid adapter version');
    if(item.repo!==data.repo)errors.push('Adapter source repository mismatch');
    if(!safePath(item.path)||item.path!==`adapters/${item.id}`)errors.push('Unsafe or unexpected adapter path');
    if(!safePath(item.entry))errors.push('Unsafe adapter entry path');
    for(const key of ['platforms','commands','capabilities','riskDomains'])if(!Array.isArray(item[key])||!item[key].length||item[key].some(x=>typeof x!=='string'||!x.trim()))errors.push(`Invalid adapter ${key}`);
  }
  return errors;
}
async function readSource(path){
  if(!safePath(path))throw new Error('Unsafe source path');
  let current=root;
  for(const part of path.split('/')){
    current=join(current,part);const s=await lstat(current);
    if(s.isSymbolicLink())throw new Error('Source symlinks are not allowed');
  }
  return readFile(current);
}
export async function build(output=defaultOutput){
  if(resolve(output)!==resolve(defaultOutput))throw new Error('Website output must be build/website');
  for(const path of ['build','build/website']){
    const s=await lstat(join(root,path)).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
    if(s?.isSymbolicLink())throw new Error('Website output symlinks are not allowed');
  }
  const source=JSON.parse(await readSource('website/source.json'));
  if(source.repository!==repo||!/^([a-f0-9]{40})$/.test(source.audited_source_commit))throw new Error('Invalid source provenance');
  const metadataBytes=await readSource('adapters/metadata.json');
  const metadata=JSON.parse(metadataBytes);const errors=validateMetadata(metadata);
  if(errors.length)throw new Error(errors.join('; '));
  const sourcePaths=['adapters/metadata.json',...metadata.adapters.map(a=>`${a.path}/README.md`)].sort();
  if(sourcePaths.join('\n')!==source.source_files.map(f=>f.path).sort().join('\n'))throw new Error('Provenance does not cover all catalog sources');
  for(const file of source.source_files)if(sha(await readSource(file.path))!==file.sha256)throw new Error('Audited source changed: '+file.path);
  const record=JSON.parse(await readSource('website/opp.json'));
  if(record.payload.links.home!==baseURL||record.payload.license!=='MIT'||record.payload.license_scope!=='project'||record.version!==undefined||record.released!==undefined)throw new Error('Invalid catalog project metadata');
  const license=(await readSource('LICENSE')).toString('utf8');
  const evidence=new Map();
  for(const adapter of metadata.adapters){
    const text=(await readSource(`${adapter.path}/README.md`)).toString('utf8');
    if(!/Status: scaffold\./.test(text))throw new Error('Scaffold status must be reviewed for '+adapter.id);
    evidence.set(adapter.id,text);
  }
  const sourceURL=`https://github.com/${repo}`;
  const fixedSource=`${sourceURL}/blob/${source.audited_source_commit}`;
  const pageDescriptions={"spec/": "IDEL adapter metadata fields, source compatibility and scaffold interpretation.", "history/": "IDEL adapter catalog source provenance and independent metadata versions.", "license/": "MIT license for the OpenExecution adapter catalog and documentation."};
  function page(title,path,content){const description=pageDescriptions[path]??record.payload.summary;return applyStaticReadingUI(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — OpenExecution Adapter Catalog</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${baseURL}${path}">${pageMetadata({siteURL:'https://idel.openat.nextera.one/',url:baseURL+path,title:title+' — OpenExecution Adapter Catalog',description,siteName:'OpenExecution Runtime & IDEL Terminal'})}<link rel="stylesheet" href="/adapters/site.css?v=${appearanceStyleHash}"><link rel="https://opp.openat.nextera.one/relations/project/" type="application/json" href="/adapters/opp.json"></head><body><a class="skip" href="#main">Skip to content</a><header><div class="wrap"><a class="brand" href="/adapters/">OpenExecution Adapter Catalog</a><nav aria-label="Catalog"><a href="/">OpenExecution Runtime</a><a href="/adapters/">Adapters</a><a href="/adapters/spec/">Metadata reference</a><a href="/adapters/history/">History</a><a href="/adapters/license/">License</a><a href="https://openat.nextera.one/">Open@Nextera</a></nav></div></header><main id="main" class="wrap">${content}</main><footer><div class="wrap"><p>Steward · <a href="${record.owner}">Nextera</a> · <a href="${sourceURL}">Source repository</a> · <a href="/adapters/opp.json">OPP project record</a></p><p>MIT project license · Metadata updated ${esc(metadata.updated)} · Project record updated ${esc(record.updated_at.slice(0,10))}</p><p>Core content is available without JavaScript. No analytics, registration, or third-party scripts.</p></div></footer></body></html>`,{"assetBase": "/adapters/"});}
  const cards=metadata.adapters.map(a=>`<section class="adapter" id="${a.id}"><h2>${esc(a.id)}</h2><p>${esc(a.summary)}</p><p><strong>Scaffold</strong> — the source README describes a future implementation.</p><dl><dt>Package name</dt><dd><code>${esc(a.name)}</code></dd><dt>Declared version</dt><dd>${esc(a.version)} (metadata only)</dd><dt>Platforms</dt><dd>${esc(a.platforms.join(', '))}</dd><dt>Capabilities</dt><dd>${esc(a.capabilities.join(', '))}</dd><dt>Risk domains</dt><dd>${esc(a.riskDomains.join(', '))}</dd><dt>Publisher label</dt><dd>${esc(a.trust)} (source metadata; not independent certification)</dd><dt>Declared entry</dt><dd><code>${esc(a.entry)}</code> — no executable artifact is included in this repository.</dd></dl><h3>Declared behavior</h3><p>${esc(a.description)}</p><h3>Declared command coverage</h3><p>${a.commands.map(x=>`<code>${esc(x)}</code>`).join(' ')}</p><p class="fine">Command names and capability requirements describe the proposed adapter. This catalog does not execute them.</p><h3>Source README</h3><pre class="source-readme">${esc(evidence.get(a.id))}</pre><p><a href="${fixedSource}/${a.path}/README.md">Pinned source</a> · <a href="/adapters/readmes/${a.id}.md">Plain Markdown</a></p></section>`).join('\n');
  const overview=`<p class="fine">IDEL / Adapter metadata</p><h1>Adapters for IDEL</h1><p class="lead">Metadata and documented scaffolds used by the local IDEL runtime. The catalog is a runtime feature; a separate adapter platform is outside the current roadmap.</p><div class="facts"><span>Project state · ${esc(record.state)}</span><span>Catalog schema · ${metadata.schemaVersion}</span><span>Adapters · ${metadata.adapters.length}</span><span>License · MIT</span></div><p class="notice">All six adapter folders currently contain scaffold READMEs. The catalog describes planned command coverage and requirements; it does not supply downloadable adapter packages or runnable entry files.</p><p>The <a href="/">OpenExecution Runtime</a> can read the machine-readable index. This site preserves its JSON bytes and existing GitHub raw endpoint. <a href="/adapters/metadata.json" type="application/json">Read metadata.json</a> · <a href="/adapters/spec/">Metadata reference</a></p>${cards}`;
  const spec=`<h1>Adapter metadata reference</h1><p>The index is <code>adapters/metadata.json</code> in the source repository. The hosted endpoint is <a href="/adapters/metadata.json">${baseURL}metadata.json</a>.</p><p>The top-level fields are <code>schemaVersion</code>, <code>updated</code>, <code>repo</code>, and <code>adapters</code>. Each adapter declares its ID, package name, version, summary, description, source repository/path, platforms, command names, capability requirements, risk domains, publisher trust label, and entry path.</p><h2>Interpreting entries</h2><p>Metadata values such as <code>version: "0.1.0"</code>, <code>trust: "official"</code>, and <code>entry: "dist/index.js"</code> are publisher declarations. They do not establish a published package, trusted execution, or the existence of an implementation. The scaffold READMEs remain the source evidence for the current state.</p><h2>Compatibility</h2><p>The JSON is copied byte-for-byte. Existing consumers may continue using <a href="https://raw.githubusercontent.com/${repo}/main/adapters/metadata.json">the GitHub raw endpoint</a>. A web-host migration does not change package names, IDs, or adapter entry fields.</p><p>The website’s build validates local metadata shape and paths without running adapter commands. Consumers must apply their own installation, trust, execution policy, and capability checks.</p><p><a href="${fixedSource}/adapters/metadata.json">Pinned metadata source</a> · <a href="/adapters/">Adapter entries and README evidence</a></p>`;
  const history=`<h1>Catalog history</h1><p>The index records an update date of <strong>${esc(metadata.updated)}</strong> and schema version ${metadata.schemaVersion}. The umbrella catalog does not declare a release version or release date; the OPP record therefore omits them.</p><p>The website was built from metadata and six scaffold READMEs audited at <a href="${sourceURL}/commit/${source.audited_source_commit}">${source.audited_source_commit}</a>. <a href="${sourceURL}/commits/main/">Source history</a> remains available in the original repository.</p><p>The catalog and associated documentation use the MIT license. This migration does not publish adapter software or execute its commands.</p>`;
  const legal=`<h1>MIT license</h1><p>The OpenExecution adapter catalog and associated documentation use the MIT license. The software runtime has its own repository and license record.</p><p><a href="/adapters/LICENSE">Plain text license</a> · <a href="${sourceURL}/blob/main/LICENSE">Repository license</a></p><pre>${esc(license)}</pre>`;
  const pages=[['','Catalog',overview],['spec/','Metadata reference',spec],['history/','History',history],['license/','License',legal]];
  await rm(output,{recursive:true,force:true});await mkdir(join(output,'readmes'),{recursive:true});
  for(const [path,title,content] of pages){await mkdir(join(output,path),{recursive:true});await writeFile(join(output,path,'index.html'),page(title,path,content));}
  await Promise.all([copyFile(join(root,'LICENSE'),join(output,'LICENSE')),copyFile(join(sitePath(),'site.css'),join(output,'site.css')),copyFile(join(sitePath(),'opp.json'),join(output,'opp.json')),writeFile(join(output,'metadata.json'),metadataBytes)]);
  for(const a of metadata.adapters)await writeFile(join(output,'readmes',a.id+'.md'),evidence.get(a.id));
  await writeFile(join(output,'llms.txt'),`# OpenExecution Adapter Catalog\n\n${record.payload.summary}\n\n- Catalog: ${baseURL}\n- Reference: ${baseURL}spec/\n- History: ${baseURL}history/\n- License: ${baseURL}license/\n- Metadata: ${baseURL}metadata.json\n- OPP record: ${baseURL}opp.json\n- Source: ${sourceURL}\n\nAll six adapters are documented scaffolds. No executable adapter packages or entry files are supplied. Project license: MIT. Umbrella release: not declared.\n`);
  await copyReadingAssets(output);
  await copyStaticReadingStyles(output);
  const files=['openat-reading.css','openat-reading.js','openat-static.css','index.html','spec/index.html','history/index.html','license/index.html','LICENSE','site.css','opp.json','metadata.json','llms.txt',...metadata.adapters.map(a=>'readmes/'+a.id+'.md')].sort();
  const manifest={repository:repo,audited_source_commit:source.audited_source_commit,catalog_site_commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),source_files:source.source_files,files:await Promise.all(files.map(async path=>({path,sha256:sha(await readFile(join(output,path)))})))};
  await writeFile(join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  return output;
}
function sitePath(){return join(root,'website');}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log('Built '+await build());

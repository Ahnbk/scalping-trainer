/* 빠른 시험: node tools/test_fast.js — tests/run.js를 조각으로 나눠 8개씩 동시에 돌린다 (약 15초, 합계는 run.js와 같음). 시험 추가는 tests/run.js에. */
const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),Module=require('module');
const T=path.join(__dirname,'..','tests'),RUN=path.join(T,'run.js');
const src=fs.readFileSync(RUN,'utf8').replace(/\r/g,'').split('\n');
const at=(s)=>{const i=src.findIndex(l=>l.startsWith(s));if(i<0)throw new Error('not found '+s);return i;};
const L1=at('for (const scen of MT.scenarios.concat('),L2=at('for (const scen of MT.scenarios) for (const v of scen.variants) for (const lv');
const E2=src.indexOf('}',L2),R0=src.findIndex(l=>/^require\(/.test(l));
let R1=R0;while(/^require\(/.test(src[R1]))R1++;
const tail=src.slice(src.findIndex(l=>l.startsWith("console.log((fail ?")));
const reqs=src.slice(R0,R1),NS=6;
const jobs=[];for(let i=0;i<NS;i++)jobs.push('S'+i);jobs.push('I');
const byFile={};reqs.forEach((l,i)=>{const f=l.match(/'(.+?)'/)[1];(byFile[f]=byFile[f]||[]).push(i);});
Object.keys(byFile).forEach(f=>jobs.push('R'+byFile[f].join(',')));
function code(j){let b;
 if(j[0]==='S'){const k=+j.slice(1);b=src.slice(0,L1).filter((l)=>!/^ok\(/.test(l)).concat(['let __n=0;const own=()=>(__n++)%'+NS+'==='+k+';'],src.slice(L1,E2+1).map(l=>l.replace('of MT.scenarios.concat(MT.leeno.scenarios))','of MT.scenarios.concat(MT.leeno.scenarios).filter(own))').replace(/^for \(const scen of MT\.scenarios\)/,'__n=0; for (const scen of MT.scenarios.filter(own))')),tail);}
 else if(j==='I'){const L1e=src.indexOf('}',L1);b=src.slice(0,L1).concat(src.slice(L1e+1,L2),src.slice(E2+1,R0),src.slice(R1));}
 else b=src.slice(0,L1).filter(l=>!/^ok\(/.test(l)).concat(j.slice(1).split(',').map(i=>reqs[i]),tail);
 return b.join('\n');}
if(process.argv[2]){const m=new Module(RUN,null);m.filename=RUN;m.paths=Module._nodeModulePaths(T);m._compile(code(process.argv[2]),RUN);}
else{let q=jobs.slice(),p=0,f=0,bad=0,live=0,t0=Date.now(),slow=[];const next=()=>{if(!q.length){if(!live){console.log(slow.sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x.join(' ')+'s').join(' | '));console.log((f||bad?'FAILED ':'OK ')+p+' passed, '+f+' failed, crashed '+bad+' ('+Math.round((Date.now()-t0)/1000)+'s)');process.exit(f||bad?1:0);}return;}
 const j=q.shift(),s=Date.now();live++;let o='';const c=spawn(process.execPath,[__filename,j]);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',()=>{live--;const m=/(?:OK|FAILED) (\d+) passed, (\d+) failed\s*$/.exec(o);if(m){p+=+m[1];f+=+m[2];}else{bad++;console.log(j,o.slice(-600));}o.split('\n').filter(l=>/^FAIL /.test(l)).forEach(l=>console.log(l.slice(0,300)));slow.push([j,Math.round((Date.now()-s)/1000)]);next();});};
 for(let i=0;i<8;i++)next();}

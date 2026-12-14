// Builds content/topics.json: every chapter's topics (the ### headings of its Summary),
// with word counts, so the app can lay out the long plan without loading each chapter.
// Run: node tools/build-topics.cjs   (from the site folder)
const fs=require('fs'),path=require('path');
const site=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(site,'index.html'),'utf8');
const AS_UNITS=eval('('+html.match(/const AS_UNITS=(\{[\s\S]*?\});/)[1]+')');
const asUnits=id=>(AS_UNITS[id]||[]).map(([n])=>id.slice(0,2)+'as'+n);
const tSlug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48)||'t';
function summary(t){t=t.replace(/\r/g,'');const fm=t.match(/^---\n([\s\S]*?)\n---\n/);if(fm)t=t.slice(fm[0].length);
  let s='';t.split(/\n(?=## )/).forEach(b=>{const m=b.match(/^## (.+)\n([\s\S]*)$/);if(m&&m[1].trim().toLowerCase()==='summary')s=m[2].trim()});return s}
const out={v:1,built:new Date().toISOString().slice(0,10),ch:{}};let n=0;
for(const p of ['p1','p2','p3','p4','p5','p6']){const dir=path.join(site,'content',p);
  const files=fs.readdirSync(dir).filter(f=>/^p\dc\d+\.md$/.test(f)).sort((a,b)=>parseInt(a.slice(3))-parseInt(b.slice(3)));
  for(const f of files){const ch=f.replace('.md',''),s=summary(fs.readFileSync(path.join(dir,f),'utf8')),seen={},us=asUnits(ch);let cur='';const rows=[];
    s.split(/\n(?=### )/).forEach(b=>{const m=b.match(/^### (.+)\n?([\s\S]*)$/);if(!m)return;const title=m[1].trim(),md=m[2].trim();
      let id=ch+'~'+tSlug(title);if(seen[id])id+='-'+(++seen[id]);else seen[id]=1;
      const am=title.match(/\bAS\s*(\d+)\b/);if(am&&us.includes(ch.slice(0,2)+'as'+am[1]))cur=ch.slice(0,2)+'as'+am[1];
      rows.push([id.slice(ch.length+1),title,md.split(/\s+/).filter(Boolean).length,us.length?cur:'']);n++});
    out.ch[ch]=rows}}
fs.writeFileSync(path.join(site,'content','topics.json'),JSON.stringify(out));
console.log('chapters',Object.keys(out.ch).length,'topics',n,'bytes',fs.statSync(path.join(site,'content','topics.json')).size);

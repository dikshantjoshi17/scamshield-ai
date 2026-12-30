// Reproducible split by normalized text. Only predefined common words are exported.
const fs=require('node:fs'),crypto=require('node:crypto');
const vocab='free win winner won urgent reply prize cash call text txt mobile claim offer now stop send contact service award awarded today limited valid code credit ringtone tones ring guaranteed customer selected congratulations bonus weekly rate cost per msg charge message apply terms draw voucher vouchers latest chat click link subscription expires camera phone nokia entry delivery new your you have been to a for the of from please only or and this is are will an in on at with our get out i me my u it we do that so how what can come home love ok good see later know want going when where just got like sorry day night no not'.split(' ');
const seen=new Set(),test=[],train=[[],[]];
for(const row of fs.readFileSync(process.argv[2],'utf8').trimEnd().split(/\r?\n/)){
 const [label,s]=row.split('\t');
 if(!['ham','spam'].includes(label)||!s)throw Error('Invalid data');
 const key=s.toLowerCase().replace(/\s+/g,' ').trim();
 if(seen.has(key))continue;
 seen.add(key);
 if(crypto.createHash('sha256').update(key).digest()[0]<51)test.push(row);
 else train[Number(label==='spam')].push(new Set(key.match(/[a-z]+/g)));
}
const weights={};
for(const w of vocab){
 const [a,b]=train.map(group=>(1+group.filter(t=>t.has(w)).length)/(group.length+2));
 weights[w]=Number(Math.log(b/a).toFixed(3));
}
fs.writeFileSync('weights.js','const smsWeights = '+JSON.stringify(weights,null,2)+';\nif(typeof module!=="undefined")module.exports=smsWeights;\n');
console.log(train.map(a=>a.length),test.length);
if(process.argv[3])fs.writeFileSync(process.argv[3],test.join('\n'));

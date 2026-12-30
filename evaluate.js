// Run with node evaluate.js path/to/sms.tsv
const fs=require('node:fs');
const scan=require('./scan');
const rows=fs.readFileSync(process.argv[2],'utf8').trimEnd().split(/\r?\n/);
function evaluate(lines){
  const table={ham:[0,0,0],spam:[0,0,0]};
  for(const line of lines){
    const [label,text,...extra]=line.split('\t');
    if(!['ham','spam'].includes(label)||!text||extra.length) throw Error('Expected label TAB message');
    table[label][scan(text).level]++;
  }
  console.log(lines.length,table);
  for(const threshold of [1,2]){
    const count=a=>a.slice(threshold).reduce((x,y)=>x+y,0);
    const tp=count(table.spam),fp=count(table.ham);
    const fn=table.spam.slice(0,threshold).reduce((x,y)=>x+y,0);
    const pct=(x,y)=>y?(100*x/y).toFixed(2):'n/a';
    console.log({threshold,accuracy:pct(lines.length-fp-fn,lines.length),precision:pct(tp,tp+fp),recall:pct(tp,tp+fn),f1:pct(2*tp,2*tp+fp+fn)});
  }
}
evaluate(rows);
evaluate([...new Set(rows)]);

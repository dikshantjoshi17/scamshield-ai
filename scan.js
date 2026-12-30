const learned=typeof module!=='undefined'?require('./weights'):smsWeights;
function smsSignal(s){
  const terms=[...new Set(s.match(/[a-z]+/g))].filter(w=>Object.hasOwn(learned,w));
  return terms.length>=2 && terms.reduce((a,w)=>a+learned[w],0)>4;
}
// Small multinomial naive Bayes baseline. All samples are synthetic.
const samples = [
 ['team meeting tomorrow please bring notes','your interview is scheduled for monday','never share your otp or password','application received no fees required','your order has shipped','your account statement is available','कल बैठक है','ओटीपी किसी को न बताएं'],
 ['urgent pay refundable fee to secure job','claim your free reward now','account suspended verify immediately','send otp to receive cashback','pay deposit for guaranteed income','winner claim prize now','तुरंत भुगतान करें इनाम जीतें','खाता बंद होगा ओटीपी भेजें']
];
const words = s => s.toLowerCase().match(/[\p{L}\p{M}]+/gu) || [];
const counts = samples.map(group => {
  const tokens = words(group.join(' ')), freq = new Map();
  for(const w of tokens) freq.set(w,(freq.get(w)||0)+1);
  return {freq,total:tokens.length};
});
const vocab = new Set(words(samples.flat().join(' ')));
function resemblesSpam(s){
  const known = [...new Set(words(s))].filter(w=>vocab.has(w));
  const scores = counts.map(({freq,total})=>known.reduce((sum,w)=>
    sum+Math.log(((freq.get(w)||0)+1)/(total+vocab.size)),0));
  return known.length>=2 && scores[1]-scores[0]>1.25;
}
function scan(input){
  const s=input.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g,'').replace(/\s+/g,' ').trim();
  const flags=new Set(), hosts=new Set();
  const add=k=>flags.add(k);
  const clean=s.replace(/(?:never|do not|don't|dont) share (?:your )?(?:otp|password|pin)/g,'');
  if(/(?:share|send|tell|enter|provide|confirm).{0,28}\b(?:otp|pin|password|cvv|verification code)\b|(?:otp|pin|ओटीपी|पिन).{0,15}(?:भेज|बताओ|बताएं|bhejo|batao)/.test(clean)) add('secret');
  if(/(?:registration|processing|refundable|joining|training|interview|security) (?:fees?|deposit|charges?)|pay.{0,25}(?:job|interview)|नौकरी.{0,25}(?:शुल्क|पैसे)/.test(s)) add('fee');
  if(/urgent|immediately|within \d+ minutes|suspend|blocked|तुरंत|बंद हो/.test(s)) add('rush');
  if(/lottery|claim.{0,22}(?:reward|prize|cashback)|guaranteed (?:returns|income)|इनाम|लॉटरी/.test(s)) add('bait');
  if(/anydesk|teamviewer|share your screen|स्क्रीन शेयर/.test(s)) add('remote');
  for(const token of s.split(' ')){
    const raw=token.replace(/^[<([]+|[>,.!?)\]]+$/g,'');
    if(!/^(?:https?:\/\/|www\.|[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?:[/:?#]|$))/i.test(raw)) continue;
    try {
      const u=new URL(raw.includes('://')?raw:'https://'+raw);
      const h=u.hostname.replace(/\.$/,'');
      hosts.add(h);
      if(u.username||u.password) add('mask');
      if(/(^|\.)xn--|^\[|^\d+\./.test(h)) add('host');
      if(/(^|\.)(bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl\.at)$/.test(h)) add('short');
      if(u.protocol==='http:') add('http');
    } catch {add('invalid')}
  }
  if(smsSignal(s)) add('sms');
  if(resemblesSpam(s)) add('model');
  const strong=['fee','secret','remote','mask'].some(k=>flags.has(k));
  return {level:strong?2:flags.size||hosts.size?1:0,flags:[...flags],hosts:[...hosts]};
}
if(typeof module!=='undefined') module.exports=scan;

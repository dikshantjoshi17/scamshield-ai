const assert=require('node:assert/strict'),scan=require('./scan');
for(const [s,l] of [
 ['Never share your OTP',0],['Team meeting tomorrow',0],['send OTP',2],
 ['pay registration fee now',2],['नौकरी के लिए शुल्क दें',2],['ओटीपी भेजें',2],
 ['https://bank.example@evil.invalid',2],['http://192.0.2.1',1],
 ['https://example.org',1],['claim prize now',1],['Share your screen',2],
 ['कल बैठक है',0],['urgent',1],['send O\u200bTP',2]
]) assert.equal(scan(s).level,l,s);
assert.deepEqual(scan('https://bank.example@evil.invalid/path').hosts,['evil.invalid']);
assert.ok(scan('bit.ly/test').flags.includes('short'));
assert.ok(scan('winner claim prize now').flags.includes('model'));
console.log('17 checks passed');

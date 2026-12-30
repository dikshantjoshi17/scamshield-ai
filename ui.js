const $=id=>document.getElementById(id);
const copy={
 pic:['Read a screenshot','स्क्रीनशॉट पढ़ें'],read:['Extract text','टेक्स्ट निकालें'],
 privacy:['PNG, JPEG or WebP up to 8 MB. Downloads Tesseract from jsDelivr. Recognition runs locally and replaces the message. Choose the language above first.','8 MB तक PNG, JPEG या WebP। jsDelivr से Tesseract डाउनलोड होगा। टेक्स्ट इसी डिवाइस पर निकलेगा और पुराने संदेश की जगह लेगा। पहले भाषा चुनें।'],
 tag:['PRIVATE • ON DEVICE','निजी • आपके डिवाइस पर'],heading:['Check before you click.','क्लिक करने से पहले जाँचें।'],
 try:['Try an example','उदाहरण'],job:['Job offer','नौकरी'],bank:['Bank alert','बैंक संदेश'],normal:['Meeting','बैठक'],
 label:['Message, email or link','संदेश, ईमेल या लिंक'],run:['Check message →','जाँच करें →'],clear:['Clear','हटाएँ'],result:['REVIEW','परिणाम'],
 foot:['Local rules + experimental text model. Links stay unopened. This tool can miss scams and flag genuine messages.','स्थानीय नियम और प्रयोगात्मक मॉडल। लिंक नहीं खोले जाते। असली और नकली संदेश पहचानने में गलती हो सकती है।'],
 empty:['Ready to check','जाँच के लिए तैयार'],hint:['Remove personal details and codes before pasting.','पहले निजी जानकारी और कोड हटा दें।'],
 0:['No obvious signs found','कोई स्पष्ट संकेत नहीं मिला'],1:['Check carefully','ध्यान से जाँचें'],2:['Strong warning signs','गंभीर चेतावनी'],
 advice:['Verify the sender using a contact you already trust. Never share a PIN or OTP.','भरोसेमंद नंबर से अलग से पुष्टि करें। पिन या ओटीपी कभी साझा न करें।'],
 secret:['Requests a private code or password.','गुप्त कोड या पासवर्ड माँगा गया है।'],
 fee:['Mentions an upfront fee. Verify the job directly with the employer.','अग्रिम शुल्क का ज़िक्र है। कंपनी से सीधे नौकरी की पुष्टि करें।'],
 rush:['Pressure to act quickly can discourage checks.','जल्दी करने का दबाव जाँच से रोक सकता है।'],
 bait:['Promises a prize or guaranteed earnings.','इनाम या पक्की कमाई का वादा है।'],
 remote:['Mentions screen sharing or remote access.','स्क्रीन साझा करने या रिमोट एक्सेस का ज़िक्र है।'],
 mask:['Text before @ can hide the actual destination.','@ के पहले लिखा नाम असली पता छिपा सकता है।'],
 short:['A shortened link hides its destination.','छोटे लिंक से असली पता नहीं दिखता।'],
 host:['Numeric or encoded address. Check the domain carefully.','संख्या या कोड वाला पता है। डोमेन जाँचें।'],
 http:['HTTP link lacks transport encryption.','HTTP लिंक में ट्रांसपोर्ट एन्क्रिप्शन नहीं है।'],
 invalid:['Could not parse a link.','लिंक पढ़ा नहीं जा सका।'],
 sms:['Word patterns resemble SMS spam. Verify independently.','शब्द स्पैम जैसे हैं। अलग से पुष्टि करें।'],
 model:['Wording resembles synthetic scam examples. This is a weak signal.','शब्द नमूना धोखाधड़ी संदेशों से मिलते हैं। यह कमजोर संकेत है।'],
 domain:['Unverified host · ','अपुष्ट डोमेन · ']
};
const examples={job:['Selected for a remote job! Pay a refundable fee of ₹999 immediately.','नौकरी पक्की करने के लिए तुरंत शुल्क जमा करें।'],bank:['Account blocked! Send OTP now. https://bank.example@alerts.invalid','खाता बंद होगा। तुरंत ओटीपी भेजें। https://bank.example@alerts.invalid'],normal:['Team meeting tomorrow. Please bring notes.','कल बैठक है। अपने नोट्स लाएँ।']};
const t=k=>copy[k][$('lang').selectedIndex];
let current;
function render(){
 document.documentElement.lang=$('lang').value;
 for(const k of ['pic','read','privacy','tag','heading','try','job','bank','normal','label','run','clear','result','foot']) $(k).textContent=t(k);
 $('msg').placeholder=t('hint');
 $('run').disabled=!$('msg').value.trim();
 $('status').textContent=t(current?current.level:'empty');
 $('status').style.color=current?.level===2?'#ffbf9f':'#edfffa';
 $('next').textContent=t(current?'advice':'hint');
 $('list').replaceChildren();
 if(current) for(const line of [...current.flags.map(t),...current.hosts.map(h=>t('domain')+h)]){
  const item=document.createElement('li');item.textContent=line;$('list').append(item);
 }
}
function reset(){current=null;render()}
$('msg').oninput=reset;
$('clear').onclick=()=>{$('msg').value='';reset();$('msg').focus()};
$('lang').onchange=render;
$('run').onclick=()=>{current=scan($('msg').value);render();$('status').scrollIntoView({block:'nearest'})};
for(const k in examples) $(k).onclick=()=>{$('msg').value=examples[k][$('lang').selectedIndex];reset();$('run').click()};
render();

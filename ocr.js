// Optional browser OCR. No CDN requests until the user asks to extract text.
function loadEngine(){
 if(window.Tesseract) return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';
  script.onload=resolve;
  script.onerror=reject;
  document.head.append(script);
 });
}
$('read').onclick=async()=>{
 const file=$('file').files[0],hi=$('lang').value==='hi';
 const say=(en,hindi)=>$('notice').textContent=hi?hindi:en;
 if(!file||file.size>8388608||!/^image\/(png|jpeg|webp)$/.test(file.type))
  return say('Select a supported image up to 8 MB.','8 MB तक की सही फ़ाइल चुनें।');
 let worker,bitmap;
 const controls=['file','read','msg','clear','run','job','bank','normal','lang'];
 controls.forEach(k=>$(k).disabled=true);
 try{
  say('Reading image…','चित्र पढ़ रहे हैं…');
  bitmap=await createImageBitmap(file);
  if(bitmap.width*bitmap.height>12000000) throw Error('Size');
  await loadEngine();
  worker=await window.Tesseract.createWorker(hi?'hin+eng':'eng',1,{
    workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js',
    corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0',
    cacheMethod:'none'
  });
  const {data}=await worker.recognize(file);
  if(!data.text.trim()||data.text.length>8000) throw Error('Crop');
  $('msg').value=data.text.trim();
  current=null;
  say('Check the text for errors before scanning.','जाँच से पहले टेक्स्ट में गलतियाँ सुधारें।');
 }catch{
  say('Could not read. Check your connection or crop the image. You can also paste text.','चित्र नहीं पढ़ सके। इंटरनेट जाँचें या छोटा चित्र चुनें।');
 }finally{
  bitmap?.close();
  controls.forEach(k=>$(k).disabled=false);
  $('file').value='';
  render();
  if(worker) await worker.terminate();
 }
};

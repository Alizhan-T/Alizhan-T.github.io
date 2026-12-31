// Код на экране MacBook. Куски взяты слово в слово из репозиториев Алижана: AliSnow, MINDAIL и AliSpi.
// Чтобы показать другой файл, замени имя и текст ниже: ширина до 64 знаков, без обратных кавычек.
const FILES=[
['AliSnowApp.swift',String.raw`func summonSanta() {
    guard settings.weatherMode.supportsSantaPlow else { return }
    if !settings.isActive {
        settings.isActive = true
    }
    for overlay in overlaysByDisplay.values {
        overlay.renderer.summonSanta()
    }
}

func clearAccumulation() {
    for overlay in overlaysByDisplay.values {
        overlay.renderer.clearAccumulation(animated: true)
    }
}`],
['vault-utils.js',String.raw`function hashPathId(relPath) {
  const str = String(relPath || '');
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ (c + i), 2246822519);
    h3 = Math.imul(h3 ^ (c * 31 + 17), 3266489917);
    h4 = Math.imul(h4 ^ ((c << 5) ^ i), 668265263);
  }
  const hex = n => (n >>> 0).toString(16).padStart(8, '0');
  return 'f_' + hex(h1) + hex(h2) + hex(h3) + hex(h4);
}`],
['relevance.py',String.raw`def detect_lang(text: str) -> str:
    if re.search(r"[\u3040-\u30ff]", text):
        return "JA"
    if re.search(r"[\uac00-\ud7af]", text):
        return "KO"
    if re.search(r"[\u4e00-\u9fff]", text):
        return "ZH"
    if re.search(r"[а-яА-ЯёЁ]", text):
        return "RU"
    return "EN"`]];

const EDITOR=(()=>{
 const cv=document.createElement('canvas'),x=cv.getContext('2d'),RATIO=.594; // высота экрана к ширине
 const INK={kw:'#ff7a88',fn:'#8fc0ff',str:'#f3c67e',num:'#f3c67e',txt:'#e9edf3',dim:'#8b93a1'};
 const RE=/(r?"[^"]*"|'[^']*')|\b(func|guard|let|var|for|in|if|else|return|true|false|function|const|def|not|and|or|import)\b|\b(0x[\da-f]+|\d+)\b|\b([A-Za-z_]\w*)(?=\()|\b(String|Math)\b/g;
 let W=0,cols=64,file=0,n=0,wait=0,rows=[],total=0,ready=false,dirty=true,blink=true,last=-1;
 // цвета считаем один раз на файл, длинные строки переносим по пробелу или точке
 const open=()=>{const text=FILES[file][1],ink=new Array(text.length).fill('txt');for(const m of text.matchAll(RE)){const k=m[1]?'str':m[2]?'kw':m[3]?'num':'fn';for(let i=0;i<m[0].length;i++)ink[m.index+i]=k}
  rows=[];let at=0;for(const line of text.split('\n')){const pad=line.match(/^ */)[0].length;let from=0,shift=0;
   while(line.length-from+shift>cols+2){let end=from+cols-shift,cut=end;while(cut>from+pad+6&&line[cut]!=='.'&&line[cut-1]!==' ')cut--;if(cut<=from+pad+6)cut=end;rows.push({from:at+from,to:at+cut,shift});from=cut;shift=pad+4}
   rows.push({from:at+from,to:at+line.length,shift});at+=line.length+1}
  rows.ink=ink;rows.text=text;total=text.length};
 const draw=()=>{const H=cv.height,p=W*.034,size=(W-p*2)/cols/.6,lh=size*1.41,top=H*.135;x.clearRect(0,0,W,H);x.textBaseline='middle';
  x.font=`500 ${Math.min(size,W*.026)}px Code,ui-monospace,monospace`;x.fillStyle=INK.dim;x.fillText(FILES[file][0],W*.125,H*.052);
  x.font=`500 ${size}px Code,ui-monospace,monospace`;const cw=x.measureText('0').width,fit=Math.floor((H-top-p*.6)/lh);let cur=rows.findIndex(r=>n<=r.to);if(cur<0)cur=rows.length-1;const first=Math.max(0,cur-fit+1);
  for(let i=first;i<=cur;i++){const r=rows[i],y=top+(i-first+.5)*lh,end=Math.min(r.to,n);let a=r.from;while(a<end){let b=a+1;while(b<end&&rows.ink[b]===rows.ink[a])b++;x.fillStyle=INK[rows.ink[a]];x.fillText(rows.text.slice(a,b),p+(a-r.from+r.shift)*cw,y);a=b}
   if(i===cur&&blink){x.fillStyle=INK.kw;x.fillRect(p+(end-r.from+r.shift)*cw+size*.06,y-size*.6,Math.max(2,size*.11),size*1.2)}}};
 return{cv,RATIO,
  size(w,small){w=Math.min(1500,Math.round(w));const c=small?46:64;if(w===W&&c===cols&&ready)return;W=w;cv.width=W;cv.height=Math.round(W*RATIO);if(c!==cols||!ready){cols=c;open()}ready=dirty=true},
  // шаг набора; true, если картинку нужно отдать видеокарте заново
  tick(dt,now){if(!ready)return false;const was=n;wait-=dt;
   while(wait<=0){if(n>=total){file=(file+1)%FILES.length;n=0;open();wait=.35;dirty=true;break}
    const c=rows.text[n++];if(c==='\n'){while(rows.text[n]===' ')n++;wait+=.11}else wait+=.012+Math.random()*.016;if(n>=total)wait=2.6}
   const on=n<total||now%1<.55;if(n!==was||on!==blink)dirty=true;blink=on;if(!dirty||now-last<.033&&now>=last)return false;last=now;dirty=false;draw();return true},
  touch(){dirty=true}}})();
document.fonts.load('500 16px Code','aя').then(()=>EDITOR.touch(),()=>{});

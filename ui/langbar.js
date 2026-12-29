(()=>{const bar=document.createElement('div');bar.id='langbar';
[['ru','RU'],['en','EN'],['de','DE']].forEach(([k,l])=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=l;b.setAttribute('aria-pressed',String(LANG===k));b.onclick=()=>{try{localStorage.setItem('msb-ui',k);}catch(e){}location.reload();};bar.appendChild(b);});
document.getElementById('app').prepend(bar);document.documentElement.lang=LANG;})();


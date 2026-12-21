/* Temporary "site under development by Open Idea" banner + popup.
   To remove: delete this file, img/openidea-hands*.webp, and the <script src="dev-banner.js"> tags. */
(()=>{
const URL='https://techpartner.openidea.co.in/';
const BAR_KEY='oi-dev-banner-closed',POP_KEY='oi-dev-popup-closed';
const seen=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}};
const mark=k=>{try{sessionStorage.setItem(k,'1')}catch(e){}};
const showBar=!seen(BAR_KEY),showPop=!seen(POP_KEY);
if(!showBar&&!showPop)return;

const css=`
.oi-bar{position:relative;z-index:25;display:flex;align-items:center;gap:14px;min-height:52px;padding:8px 52px 8px 16px;overflow:hidden;
background:linear-gradient(90deg,#f7fafb 0%,#eaf1f4 55%,#dde8ed 100%);color:#13232e;font:500 13.5px/1.4 Poppins,system-ui,sans-serif;
border-bottom:1px solid #cfe3ea;box-shadow:inset 0 -2px 0 rgba(25,195,214,.35)}
.oi-bar::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;
background:linear-gradient(90deg,transparent 0 12%,rgba(25,195,214,.35) 12% 12.15%,transparent 12.15%) 0 70%/100% 1px no-repeat,
linear-gradient(90deg,transparent 0 70%,rgba(25,195,214,.35) 70% 92%,transparent 92%) 0 30%/100% 1px no-repeat}
.oi-art{position:absolute;right:44px;top:50%;transform:translateY(-50%);height:64px;width:auto;opacity:.9;pointer-events:none;
-webkit-mask:linear-gradient(90deg,transparent,#000 25%);mask:linear-gradient(90deg,transparent,#000 25%)}
.oi-txt{position:relative;flex:1;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 12px;text-align:center}
.oi-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#19c3d6;margin-right:8px;vertical-align:1px;box-shadow:0 0 0 0 rgba(25,195,214,.6);animation:oiPulse 2s infinite}
.oi-bar b,.oi-pop b{font-weight:600;color:#0a6f7c}
.oi-cta{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:6px 14px;border-radius:999px;background:#13232e;color:#fff!important;text-decoration:none;font-weight:500;font-size:12.5px;white-space:nowrap;transition:background .2s}
.oi-cta:hover,.oi-cta:focus-visible{background:#0a6f7c}
.oi-x{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:50%;background:rgba(19,35,46,.08);color:#13232e;font:400 20px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}
.oi-x:hover,.oi-x:focus-visible{background:rgba(19,35,46,.16)}

.oi-ov{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,20,28,.62);
-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .3s}
.oi-ov.on{opacity:1}
.oi-pop{position:relative;width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:18px;text-align:center;color:#13232e;
background:linear-gradient(180deg,#fbfdfe 0%,#e9f1f4 100%);box-shadow:0 24px 60px rgba(0,0,0,.35);font:400 14.5px/1.55 Poppins,system-ui,sans-serif;
transform:translateY(14px) scale(.97);transition:transform .3s}
.oi-ov.on .oi-pop{transform:none}
.oi-pop-art{display:block;width:100%;height:auto;margin:22px 0 0;-webkit-mask:linear-gradient(180deg,#000 75%,transparent);mask:linear-gradient(180deg,#000 75%,transparent)}
.oi-pop-body{padding:6px 28px 26px}
.oi-tag{display:inline-flex;align-items:center;font:600 11px/1 Poppins,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0a6f7c;background:rgba(25,195,214,.14);padding:7px 12px;border-radius:999px}
.oi-pop h2{margin:14px 0 8px;font:600 22px/1.3 Poppins,system-ui,sans-serif;color:#13232e}
.oi-pop p{margin:0 0 18px;color:#3d505c}
.oi-pop .oi-cta{padding:12px 22px;font-size:14px;width:100%;box-sizing:border-box}
.oi-pop small{display:block;margin-top:12px;color:#6a7c87;font-size:12px}
.oi-pop small a{color:#0a6f7c}
.oi-pop .oi-x{top:12px;transform:none;right:12px;background:rgba(19,35,46,.1)}
.oi-skip{margin-top:10px;background:none;border:0;color:#4a5d69;font:500 13px Poppins,sans-serif;text-decoration:underline;cursor:pointer;padding:6px}

@keyframes oiPulse{70%{box-shadow:0 0 0 7px rgba(25,195,214,0)}100%{box-shadow:0 0 0 0 rgba(25,195,214,0)}}
@media (max-width:900px){.oi-art{opacity:.35;right:30px}}
@media (max-width:600px){.oi-bar{font-size:12.5px;padding:8px 46px 8px 12px}.oi-hide-sm{display:none}.oi-art{display:none}
.oi-pop-body{padding:4px 20px 22px}.oi-pop h2{font-size:19px}}
@media (prefers-reduced-motion:reduce){.oi-dot{animation:none}.oi-ov,.oi-pop{transition:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---- Top banner ---- */
if(showBar){
  const bar=document.createElement('div');
  bar.className='oi-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Site development notice');
  bar.innerHTML=`<img class="oi-art" src="img/openidea-hands.webp" alt="" width="320" height="64">
<div class="oi-txt"><span><span class="oi-dot" aria-hidden="true"></span>This website is under development by <b>Open Idea</b><span class="oi-hide-sm"> — Websites, CRM &amp; AI Automation</span></span>
<a class="oi-cta" href="${URL}" target="_blank" rel="noopener">Get your website →</a></div>
<button class="oi-x" type="button" aria-label="Close notice">×</button>`;
  bar.querySelector('.oi-x').onclick=()=>{bar.remove();mark(BAR_KEY)};
  const skip=document.body.querySelector(':scope > .skip');
  skip?skip.after(bar):document.body.prepend(bar);
}

/* ---- Popup (once per visit, must be closed) ---- */
if(showPop){
  setTimeout(()=>{
    if(document.querySelector('.modal.on,.lb.on'))return; // don't interrupt a visitor already in the site's own popup/gallery
    const prev=document.activeElement,ov=document.createElement('div');
    ov.className='oi-ov';
    ov.innerHTML=`<div class="oi-pop" role="dialog" aria-modal="true" aria-labelledby="oi-h">
<button class="oi-x" type="button" aria-label="Close">×</button>
<img class="oi-pop-art" src="img/openidea-hands-lg.webp" alt="" width="1000" height="200">
<div class="oi-pop-body">
<span class="oi-tag"><span class="oi-dot" aria-hidden="true"></span>Under development</span>
<h2 id="oi-h">This website is being built by <b>Open Idea</b></h2>
<p>Websites, CRM &amp; AI Automation for growing businesses. Like what you see? Let's build yours.</p>
<a class="oi-cta" href="${URL}" target="_blank" rel="noopener">Visit Open Idea →</a>
<button class="oi-skip" type="button">Continue to site</button>
</div></div>`;
    document.body.appendChild(ov);
    const ob=document.body.style.overflow;document.body.style.overflow='hidden';
    requestAnimationFrame(()=>ov.classList.add('on'));
    const close=()=>{mark(POP_KEY);ov.classList.remove('on');document.body.style.overflow=ob;removeEventListener('keydown',key);
      setTimeout(()=>ov.remove(),300);prev&&prev.focus&&prev.focus({preventScroll:true})};
    const key=e=>{if(e.key==='Escape')close();
      if(e.key==='Tab'){const f=[...ov.querySelectorAll('a,button')],a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
    ov.querySelector('.oi-x').onclick=close;ov.querySelector('.oi-skip').onclick=close;
    ov.addEventListener('click',e=>{if(e.target===ov)close()});
    addEventListener('keydown',key);
    ov.querySelector('.oi-x').focus({preventScroll:true});
  },1500);
}
})();

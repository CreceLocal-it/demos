(function(){
var h=document.querySelector('.hdr'),b=document.querySelector('.burger'),n=document.getElementById('nav');
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
if(n)n.addEventListener('click',function(e){if(e.target.tagName==='A')n.classList.remove('open')});
var y=0;addEventListener('scroll',function(){var s=scrollY;if(h)h.classList.toggle('hide',s>y&&s>200&&!(n&&n.classList.contains('open')));y=s},{passive:true});
document.querySelectorAll('form[data-wa]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();
 var d=new FormData(f),nm=(d.get('nombre')||'').trim(),t=(d.get('tel')||'').trim(),s=d.get('servicio'),m=(d.get('msg')||'').trim();
 if(!nm){f.querySelector('[name=nombre]').focus();return}
 var txt='Hola Básculas Reyes, vengo de la página web.'+(f.dataset.ctx==='calificanos'?' Quiero contarles cómo me fue.':(s?' Quiero una cotización de '+String(s).toLowerCase()+'.':''))+' Soy '+nm+'.'+(t?' Mi teléfono es '+t+'.':'')+(m?' '+m:'');
 window.open('https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent(txt),'_blank','noopener')})});
var lb=document.querySelector('.lb');
if(lb){document.querySelectorAll('.gi').forEach(function(g){g.addEventListener('click',function(){var i=lb.querySelector('img');i.src=g.dataset.full;i.alt=g.dataset.alt;lb.hidden=false})});
 lb.addEventListener('click',function(){lb.hidden=true});addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true})}
var st=document.querySelectorAll('.stars button');
st.forEach(function(s){s.addEventListener('click',function(){var v=+s.dataset.s;st.forEach(function(x){x.classList.toggle('on',+x.dataset.s<=v)});
 document.querySelector('.r-ok').hidden=v<4;document.querySelector('.r-mal').hidden=v>=4})});
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
 document.querySelectorAll('.card,.zcard,.steps li,.strip a').forEach(function(el){el.classList.add('rv');io.observe(el)})}
})();

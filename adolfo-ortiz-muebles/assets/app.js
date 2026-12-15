(function(){
var b=document.getElementById('burger'),n=document.getElementById('mainnav');
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('a[href="#contacto"]').forEach(function(a){a.addEventListener('click',function(){if(n)n.classList.remove('open')})});
function wa(num,t){return 'https://wa.me/'+num+'?text='+encodeURIComponent(t)}
document.querySelectorAll('form.form').forEach(function(f){f.addEventListener('submit',function(ev){ev.preventDefault();
 var d=new FormData(f),m='Hola Adolfo Ortiz Cubas, vengo de la página web. '+(f.dataset.ctx||'Quiero un presupuesto.')+'\nNombre: '+d.get('nombre')+'\nMueble: '+d.get('mueble');
 if((d.get('detalle')||'').trim())m+='\nDetalle: '+d.get('detalle').trim();
 window.open(wa(f.dataset.wa,m),'_blank','noopener')})});
var r=document.getElementById('rate');
if(r){var step=document.getElementById('rateStep'),bs=r.querySelectorAll('.stars-in button');
 bs.forEach(function(x){x.addEventListener('click',function(){var k=+x.dataset.n;
  bs.forEach(function(y){var on=+y.dataset.n<=k;y.classList.toggle('on',on);y.setAttribute('aria-checked',+y.dataset.n===k)});
  if(k>=4){step.innerHTML='<p class="lead" style="margin:0 auto 14px">Gracias por tu calificación. Si querés, contanos cómo fue por WhatsApp.</p><a class="btn btn-wa big" target="_blank" rel="noopener" href="'+wa(r.dataset.wa,'Hola Adolfo Ortiz Cubas, vengo de la página web. Te califiqué con '+k+' estrellas.')+'">Contanos por WhatsApp</a>'}
  else{step.innerHTML='<p class="lead" style="margin:0 auto 14px">Lamentamos que no haya sido la experiencia que esperabas. Contanos qué pasó y lo resolvemos.</p><textarea rows="3" id="rc" aria-label="Tu comentario" placeholder="Tu comentario"></textarea><button class="btn btn-wa big" type="button" id="rs">Enviar por WhatsApp</button>';
   document.getElementById('rs').onclick=function(){window.open(wa(r.dataset.wa,'Hola Adolfo Ortiz Cubas, vengo de la página web. Te califiqué con '+k+' estrellas. '+document.getElementById('rc').value),'_blank','noopener')}}
 })})}
})();

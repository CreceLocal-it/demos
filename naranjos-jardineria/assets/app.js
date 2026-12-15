(()=>{const q=s=>[...document.querySelectorAll(s)];
q("form[data-wa]").forEach(f=>{f.addEventListener("submit",ev=>{ev.preventDefault();const d=new FormData(f);const g=k=>(d.get(k)||"").toString().trim();const m=f.dataset.marca;let t;
if(f.hasAttribute("data-rate")){const r=g("rating");if(!r){alert("Elegí cuántas estrellas.");return}t="Hola "+m+", los califico con "+r+" de 5 estrellas. "+g("m")}
else{t="Hola "+m+", vengo de la página web. Quiero un presupuesto";if(g("s"))t+=" de "+g("s").toLowerCase();if(g("z"))t+=" en "+g("z");t+=".";if(g("n"))t+=" Soy "+g("n")+".";if(g("m"))t+=" "+g("m")}
window.open("https://wa.me/"+f.dataset.wa+"?text="+encodeURIComponent(t),"_blank","noopener")})});
const st=q(".star");st.forEach(b=>b.addEventListener("click",()=>{const v=+b.dataset.v;st.forEach(x=>x.classList.toggle("on",+x.dataset.v<=v));const f=document.querySelector("form[data-rate]");f.hidden=false;f.rating.value=v}));})();
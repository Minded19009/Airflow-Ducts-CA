(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.inspection-question').forEach(item=>{
  const summary=item.querySelector('summary');let animation=null;let expanded=item.open;
  summary.addEventListener('click',event=>{
   if(reduced.matches||!item.animate)return;
   event.preventDefault();const start=item.getBoundingClientRect().height;
   if(animation){animation.cancel();animation=null;}
   expanded=!expanded;item.open=true;item.style.height='auto';
   const end=expanded?item.getBoundingClientRect().height:summary.getBoundingClientRect().height+2;
   item.style.overflow='hidden';
   animation=item.animate([{height:start+'px'},{height:end+'px'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
   animation.onfinish=()=>{item.open=expanded;item.style.removeProperty('height');item.style.removeProperty('overflow');animation=null;};
  });
 });
})();

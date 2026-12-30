(()=>{"use strict";
 const v=document.getElementById("trailerNorma"),button=document.getElementById("playTrailer");
 if(!v||!button)return;
 button.hidden=false;
 button.addEventListener("click",()=>{v.play().catch(()=>{button.hidden=true;v.focus();});});
 v.addEventListener("play",()=>{const moving=document.activeElement===button;button.hidden=true;if(moving)v.focus({preventScroll:true});});
})();

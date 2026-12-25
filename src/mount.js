// Use as an ES module in the homepage. Call the returned function on unmount.
export function mountBildora(hero,src='/Bildora-Overlay-V3.1.html'){
 const url=new URL(src,location.href);
 if(url.origin!==location.origin)throw Error('Serve the V3.1 overlay on the same origin');
 url.searchParams.set('embed','1');
 const frame=document.createElement('iframe'), button=document.createElement('button');
 frame.src=url.href;frame.tabIndex=-1;frame.title='Bildora industrial robot';frame.allow='autoplay';
 frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:none;z-index:1';
 button.type='button';button.textContent='DON’T CLICK';
 button.style.cssText='position:absolute;top:13%;right:3%;z-index:3;background:#ad5351;color:white;font:600 clamp(9px,.8vw,12px) Arial;border:0;padding:.62em 1em;border-radius:4px;box-shadow:none;cursor:pointer';
 const send=data=>frame.contentWindow?.postMessage({channel:'bildora-v3',...data},url.origin);
 function move(e){const r=frame.getBoundingClientRect();send({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height})}
 function leave(){send({action:'leave'})}
 button.onclick=()=>send({action:'scatter'});
 hero.append(frame,button);
 const resize=new ResizeObserver(()=>{const narrow=hero.clientWidth/hero.clientHeight<1.5;frame.style.height=narrow?(hero.clientWidth/1.75)+'px':'100%';frame.style.aspectRatio=narrow?'1.75':'auto';frame.style.top=narrow?'auto':'0';button.style.top=narrow?'auto':'13%';button.style.bottom=narrow?(hero.clientWidth/1.75*.91)+'px':'auto'});
 resize.observe(hero);
 hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',leave);
 return ()=>{resize.disconnect();hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',leave);button.remove();frame.remove()}
}

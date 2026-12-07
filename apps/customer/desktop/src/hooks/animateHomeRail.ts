// Homepage only. Animate the scroll offset without moving/resizing cards.
export const HOME_RAIL_DURATION = 520;
export function animateHomeRail(track: HTMLElement, destination: number, done: () => void): () => void {
 const start=track.scrollLeft;
 const target=Math.max(0,Math.min(track.scrollWidth-track.clientWidth,destination));
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0;
 let started:number|undefined;
 const tick=(now:number)=>{
  started??=now;
  const t=motion.matches?1:Math.min(1,(now-started)/HOME_RAIL_DURATION);
  // Smootherstep: continuous acceleration and deceleration at both ends.
  const eased=t*t*t*(t*(t*6-15)+10);
  track.scrollLeft=start+(target-start)*eased;
  if(t<1)frame=requestAnimationFrame(tick);
  else{track.scrollLeft=target;done();}
 };
 frame=requestAnimationFrame(tick);
 return()=>cancelAnimationFrame(frame);
}

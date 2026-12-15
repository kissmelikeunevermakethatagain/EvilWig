// Project curled petals from a shared 3D space onto the paper.
(() => {
  const hero = document.querySelector('.hero');
  const art = hero.querySelector('.hero-art');
  const lake = hero.querySelector('.landscape');
  const canvas = document.getElementById('wind');
  const ctx = canvas.getContext('2d');
  const motion = document.querySelector('.motion-control');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) return;

  let width, height, artHeight, raf, last, time = 0;
  let inView = true, paused = false;
  let x = 0, y = 0, tx = 0, ty = 0, gust = 0;
  const {cos, sin, PI} = Math;
  const petals = Array.from({length:30}, (_,i) => ({
    seed:i * 2.4, speed:0.027 + (i % 7)*.0035,
    depth: (i*0.618)%1, size: 7+(i%5)*1.25
  }));

  function resize() {
    width = hero.clientWidth;
    height = canvas.clientHeight;
    artHeight = art.offsetHeight;
    const ratio = Math.min(devicePixelRatio,1.65);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }

  function drawPetal(p, mobile) {
    const angle = p.seed + time*(.74+p.depth*.36);
    const z = p.depth * .65 - .29 + sin(angle*.39)*.08;
    const perspective = 1/(1-z);
    const v = ((time*p.speed+p.seed*.17)%1.23)-.14;
    const u = ((p.seed*.53+time*.013)%1.28)-.13;
    const cx = width*u + (sin(angle*.56)*53 + x*25 + gust*33)*perspective;
    const cy = height*v + (cos(angle*.73)*13 + y*18)*perspective;
    if (cy<0 || cy>height || cx<0 || cx>width) return;
    const overText = mobile ? cy>artHeight : (cx>width*.055 && cx<width*.47 && cy<height*.86);
    const radius = p.size*perspective*(mobile ? .72 : 1);
    const pitch = angle*.91, turn = angle*.67, spin=angle*.45+sin(angle);
    const sa=sin(spin), ca=cos(spin), sb=sin(turn), cb=cos(turn);
    const sp=sin(pitch), cp=cos(pitch);
    // The crease and curled sides have different normals and catch light separately.
    function point(a,b,c) {
      const h=b*cp-c*sp, d=b*sp+c*cp;
      const w=a*cb-d*sb, k=radius/(1-(a*sb+d*cb)*radius/650);
      return [cx+(w*ca-h*sa)*k,cy+(w*sa+h*ca)*k];
    }
    const root=point(-1,0,0), tip=point(.94,0,.17);
    ctx.globalAlpha = (overText ? .14 : .78)*Math.min(1,cy/100,(height-cy)/65);
    for(const side of [-1,1]) {
      const light = (cb*cp+side*sb*.42)*.5+.5;
      const tone = ctx.createLinearGradient(...root,...tip);
      tone.addColorStop(0, 'hsl(345 72% '+(21+light*18)+'%)');
      tone.addColorStop(.63, 'hsl(347 63% '+(34+light*22)+'%)');
      tone.addColorStop(1, 'hsl(8 66% '+(49+light*30)+'%)');
      ctx.fillStyle=tone;
      ctx.beginPath();
      ctx.moveTo(...root);
      ctx.bezierCurveTo(...point(-.8,side*.43,.07),...point(.45,side*.76,.41),...tip);
      ctx.bezierCurveTo(...point(.21,0,-.26),...point(-.39,0,.12),...root);
      ctx.fill();
    }
  }

  function frame(now) {
    const dt=Math.min(.05,(now-last)/1000);
    if (now-last < (width < 760 ? 30 : 14)) {raf=requestAnimationFrame(frame);return;}
    last=now;
    time+=dt*(1+gust);
    gust*=Math.exp(-dt*2.4);
    x+=(tx-x)*(1-Math.exp(-4*dt));
    y+=(ty-y)*(1-Math.exp(-4*dt));
    const mobile=width<=760 || (width<=960 && width/hero.clientHeight<=.9);
    const scroll=Math.min(1,window.scrollY/height);
    if (!mobile) {
      art.style.transform='perspective(1600px) translate3d('+x*8+'px,'+(y*4+scroll*38)+'px,0) rotateY('+x*1.3+'deg) scale(1.024)';
      lake.style.transform='translate3d('+(-x*12)+'px,'+(scroll*70)+'px,0)';
    } else {
      art.style.transform=lake.style.transform='';
    }
    ctx.clearRect(0,0,width,height);
    for (let i=0;i<(mobile?16:petals.length);i++) drawPetal(petals[i],mobile);
    raf=requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(raf);
    updateControls();
    document.documentElement.classList.toggle('paused', paused || !inView);
    if (reduced.matches) {
      ctx.clearRect(0,0,width,height);
      lake.style.transform=art.style.transform='';
    }
    if (!inView || document.hidden || paused || reduced.matches) return;
    last=performance.now();
    raf=requestAnimationFrame(frame);
  }
  motion.addEventListener('click',()=>{
    paused=!paused;
    document.documentElement.classList.toggle("still",paused);
    document.querySelectorAll(".master-photo img").forEach(img=>img.getAnimations().forEach(a=>paused?a.pause():a.play()));
    motion.classList.toggle('paused',paused);
    motion.setAttribute('aria-label',paused?'Продолжить анимацию':'Остановить анимацию');
    sync();
  });
  hero.addEventListener('pointermove',e=>{
    tx=e.clientX/width*2-1;
    ty=(e.clientY+scrollY)/height*2-1;
  });
  hero.addEventListener('pointerleave',()=>{ tx=ty=0; });
  hero.addEventListener('pointerdown',e=>{ if (!e.target.closest('a,button')) gust=3.2; });
  function updateControls() {
    motion.hidden = reduced.matches;
    motion.classList.toggle('alongside-top', window.scrollY >= 650);
  }
  window.addEventListener('scroll',updateControls,{passive:true});
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(hero);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  resize();
  sync();
})();

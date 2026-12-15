// The price cards are the source of truth for category, price and photo order.
const descriptions = {
  1: "Малиновый парик с бирюзовыми прядями и многослойной чёлкой",
  2: "Светло-мятный парик с косой чёлкой и завитком у лица",
  3: "Пепельно-русые волны и фигурные пряди у лица",
  4: "Каштановые локоны, собранные на затылке",
  5: "Длинные пудрово-розовые волны с прямой чёлкой",
  6: "Чёрный парик с высоким хвостом и прядями у лица",
  7: "Медовый блонд с объёмной волной на боковой пробор",
  8: "Длинные малиновые локоны с густой чёлкой",
  9: "Объёмная укладка из полупрозрачных красных прядей",
  10: "Чёрный парик с высоким пучком и короткими боковыми прядями",
  11: "Длинный жёлтый парик с заострённой чёлкой"
};
const cards = [...document.querySelectorAll(".service-card")];
const works = cards.flatMap(card => {
  const tier = card.dataset.tier;
  const label = card.querySelector("h3").textContent;
  const price = card.querySelector(".service-price").textContent;
  return card.dataset.examples.split(/\s+/).map(Number).map(id => {
    const file = `work-${String(id).padStart(2,"0")}.webp`;
    return {id, tier, label, price, title: descriptions[id],
      preview: "images/works/"+file, image: "images/works/large/"+file};
  });
}).sort((a,b) => a.id-b.id);

const grid = document.querySelector("#works-grid");
const lightbox = document.querySelector('#lightbox');
const filters = document.querySelectorAll('[data-filter]');
const layoutSwitch = document.querySelector('.layout-switch');
const resultCount = document.querySelector('#result-count');
const prev = lightbox.querySelector('.lightbox-prev');
const next = lightbox.querySelector('.lightbox-next');
const turn = lightbox.querySelector('.turn-photo');
const zoom = lightbox.querySelector('.zoom');
const lens = lightbox.querySelector('.lens');
const fullImage = lens.querySelector('img');
const portraitButton = document.querySelector('.portrait');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const canMove = () => !reduceMotion.matches && !document.documentElement.classList.contains('still');
const titles = ['Фуксия и бирюза','Мятная волна','Пепельные кудри','Каштановые локоны','Пудровые волны','Высокий хвост','Медовый блонд','Малиновые волны','Рубиновые грани','Гладкий пучок','Золотая чёлка'];
let visibleWorks = works;
let album = works;
let activeWork = 0;
let workOpener;
let lastTouch = null;
let previousOverflow;
const notes = [
  'Бирюзовая прядь выглядывает из-под малиновой чёлки. На затылке короткие пряди расходятся ярусами, а кончики слегка загибаются вверх.',
  'Мягкий пробор и плавный изгиб у лица',
  'Мелкие волны по длине и отдельные завитки на чёлке',
  'Гладкий верх и низкий пучок из локонов',
  'Прямая чёлка и мелкие волны по всей длине',
  'Объём у основания хвоста подчёркивает силуэт. Две тонкие пряди обрамляют лицо, а короткие концы на затылке остаются свободными.',
  'Косой пробор и широкая волна у лица',
  'Пышная чёлка и длинные S-образные локоны',
  'Полупрозрачные пряди в форме лепестков',
  'Высокий пучок и короткие пряди у висков',
  'Длинная чёлка разделена на лёгкие пряди. Боковые пряди плавно переходят в основную длину, а концы слегка подвёрнуты внутрь.'
];
function detailPanels(work) {
  return '<span class="angles" aria-hidden="true"><img src="'+work.image+'" alt="" loading="lazy"></span>';
}
const twoDigits = n => String(n).padStart(2, '0');

function byTier(tier) {
  return tier === 'all' ? works : works.filter(work => work.tier === tier);
}

// The main photograph in collages 3 and 4 occupies less than half their width.
function previewSize(id) {
  return id === 3 || id === 4
    ? 'auto, (max-width:830px) 104vw, (max-width:1150px) 70vw, min(50vw, 800px)'
    : 'auto, (max-width:830px) 76vw, (max-width:1150px) 52vw, min(36vw, 590px)';
}

function renderWorks(tier) {
  visibleWorks = byTier(tier);
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === tier)));
  grid.innerHTML = visibleWorks.map((work, index) =>
    '<button class="work-item" type="button" data-index="'+index+'" data-id="'+work.id+'" aria-haspopup="dialog" aria-label="'+
     work.title+'. '+work.label+', '+work.price+'. Открыть фото">'+
    '<span class="print"><img src="'+work.preview+'" srcset="'+work.preview+' 560w, '+work.image+' 1280w" sizes="'+previewSize(work.id)+'" alt="'+work.title+'" loading="lazy" width="560" height="560">'+
    '<span class="view-mark"><svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="M9.5 3.5h-6v6m11-6h6v6m-17 5v6h6m11-6v6h-6"/></svg></span></span>'+
    (index===0 ? detailPanels(work) : '')+
    '<span class="work-summary"><i aria-hidden="true">№ '+twoDigits(work.id)+'</i><strong>'+titles[work.id-1]+'</strong><small>'+notes[work.id-1]+'</small><span>'+work.label+'<b>'+work.price+'</b></span><i class="inspect">Рассмотреть ближе ↗</i></span></button>'
  ).join('');
  resultCount.textContent = 'Показано работ — '+visibleWorks.length+' из '+works.length;
}
filters.forEach(button => {
  const tier = button.dataset.filter;
  button.insertAdjacentHTML('beforeend', '<small>'+byTier(tier).length+'</small>');
  button.addEventListener('click', () => {
    if(button.getAttribute('aria-pressed') === 'true') return;
    renderWorks(tier);
    if(canMove()) grid.animate([{transform:'translateY(7px)',opacity:.72},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'});
  });
});
layoutSwitch.addEventListener('click', () => {
  const allAngles = grid.classList.toggle('all-angles');
  layoutSwitch.setAttribute('aria-pressed', String(allAngles));
  if(canMove()) grid.querySelectorAll('.print img').forEach(img=>img.animate([{scale:1.05},{scale:1}],{duration:400,easing:'ease-out'}));
});
renderWorks('all');
grid.addEventListener('click', event => {
  const button = event.target.closest('.work-item');
  if (button) openWorks(button, visibleWorks, Number(button.dataset.index));
});
cards.forEach(card => {
  const button = card.querySelector('.examples');
  const examples = byTier(card.dataset.tier);
  const cover = button.querySelector('img').getAttribute('src');
  const start = Math.max(0, examples.findIndex(work => work.preview === cover));
  const img = button.querySelector('img');
  img.srcset = cover + ' 560w, ' + examples[start].image + ' 1280w';
  img.sizes = 'auto, (max-width:960px) 56vw, min(45vw, 675px)';
  const frame = document.createElement('span');
  frame.className = 'print';
  frame.dataset.id = examples[start].id;
  button.querySelector('span').textContent = examples.length === 1 ? 'Смотреть пример' : 'Смотреть примеры ('+examples.length+')';
  button.prepend(frame);
  frame.append(img);
  button.addEventListener('click', () => openWorks(button, examples, start));
});

function setZoom(on) {
  zoom.setAttribute('aria-pressed',String(on));
  zoom.setAttribute('aria-label',on?'Уменьшить фото':'Увеличить фото');
  lens.classList.toggle('zoomed',on);
  lens.scrollLeft = (lens.scrollWidth - lens.clientWidth)/2;
  lens.scrollTop = (lens.scrollHeight - lens.clientHeight)/2;
}
function showWork(index,direction=0) {
  activeWork = (index + album.length) % album.length;
  const work = album[activeWork];
  setZoom(false);
  fullImage.classList.remove('original');
  fullImage.src = work.image;
  fullImage.alt = work.title;
  lightbox.querySelector('figcaption').textContent = work.portrait ? 'Эва · Evil Wig' : titles[work.id-1]+' · '+work.price;
  lightbox.querySelector('.lightbox-counter').textContent = work.portrait ? '' :
    twoDigits(activeWork+1)+' / '+twoDigits(album.length);
  lightbox.style.setProperty('--progress',(activeWork+1)/album.length);
  if(canMove() && direction) {
    lens.getAnimations().forEach(anim=>anim.cancel());
    lens.animate([{opacity:.45,transform:'translateX('+(direction*18)+'px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
  }
  if(album.length>1){
    const preload=new Image();
    preload.src=album[(activeWork+1)%album.length].image;
  }
}
function openWorks(button, selection, index) {
  workOpener = button;
  album = selection;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  const portrait = !!album[0].portrait;
  lightbox.classList.toggle('is-portrait',portrait);
  turn.hidden = !portrait;
  prev.hidden = next.hidden = selection.length===1;
  showWork(index);
  lightbox.showModal();
}
portraitButton.addEventListener('click',()=>openWorks(portraitButton,[{
  portrait:true,image:'images/master.jpg',title:portraitButton.querySelector('img').alt
}],0));
lightbox.addEventListener('close',()=>{
  document.body.style.overflow=previousOverflow;
  workOpener?.focus({preventScroll:true});
  workOpener=null;
});
lightbox.querySelector('.lightbox-close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
prev.addEventListener('click',()=>showWork(activeWork-1,-1));
next.addEventListener('click',()=>showWork(activeWork+1,1));
turn.addEventListener('click',()=>{
  setZoom(false);
  fullImage.classList.toggle('original');
});
zoom.addEventListener('click',()=>setZoom(!lens.classList.contains('zoomed')));
lens.addEventListener('click',event=>{
  if(lens.classList.contains('zoomed')){setZoom(false);return;}
  const bounds = lens.getBoundingClientRect();
  const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
  setZoom(true);
  lens.scrollLeft = x*2 - lens.clientWidth/2;
  lens.scrollTop = y*2 - lens.clientHeight/2;
});
lightbox.addEventListener('keydown',event=>{
  if(album.length<2) return;
  if(event.key==='ArrowLeft')showWork(activeWork-1,-1);
  if(event.key==='ArrowRight')showWork(activeWork+1,1);
});
lightbox.addEventListener('touchstart',e=>{
  lastTouch=e.touches.length===1 && !lens.classList.contains('zoomed') ? e.touches[0] : null;
},{passive:true});
lightbox.addEventListener('touchend',e=>{
  if(!lastTouch||album.length<2)return;
  const dx=e.changedTouches[0].clientX-lastTouch.clientX;
  const dy=e.changedTouches[0].clientY-lastTouch.clientY;
  lastTouch=null;
  if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.3)){
    const direction=dx<0?1:-1;
    showWork(activeWork+direction,direction);
  }
},{passive:true});


const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
  nav.classList.toggle("open", open);
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label","Открыть меню");
    nav.classList.remove("open");
  }
});

// Keep the mobile menu and the small scroll indicator in sync with the page.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label","Открыть меню");
    nav.classList.remove("open");
    menuToggle.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".header-inner") && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label","Открыть меню");
    nav.classList.remove("open");
  }
});

const progressBar = document.querySelector(".scroll-progress span");
const stickyHeader = document.querySelector(".site-header");
const mobileContactCta = document.querySelector(".mobile-contact-cta");
const backToTop = document.querySelector(".back-to-top");
let contactsVisible = false;
let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
    stickyHeader.classList.toggle("is-scrolled", window.scrollY > 8);
    backToTop.hidden = window.scrollY < 650;
    mobileContactCta.classList.toggle("is-visible", window.scrollY > Math.max(650, window.innerHeight - 60) && !contactsVisible);
    scrollFrame = 0;
  });
}, { passive: true });
backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
if ("IntersectionObserver" in window) {
  const contactCtaObserver = new IntersectionObserver(([entry]) => {
    contactsVisible = entry.isIntersecting;
    mobileContactCta.classList.toggle("is-visible", window.scrollY > Math.max(650, window.innerHeight - 60) && !contactsVisible);
  }, { threshold: 0.12 });
  contactCtaObserver.observe(document.querySelector("#contacts"));
}

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        sectionLinks.find(link => link.hash === "#" + entry.target.id)?.removeAttribute("aria-current");
        return;
      }
      sectionLinks.forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-28% 0px -62% 0px" });
  sectionLinks.forEach(link => {
    const section = document.querySelector(link.hash);
    if (section) navObserver.observe(section);
  });
}

// Keep FAQ answers visually calm by opening one item at a time.
document.querySelectorAll(".accordion details").forEach(item => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    document.querySelectorAll(".accordion details").forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});

// Build the Telegram draft only on submit. The visitor sends it from the chat.
const requestForm = document.querySelector("#request-form");
const requiredFields = requestForm.querySelectorAll("[required]");
requiredFields.forEach(field => {
  field.addEventListener("input", () => field.setCustomValidity(""));
});

requestForm.addEventListener("submit", event => {
  event.preventDefault();
  for (const field of requiredFields) {
    if (!field.value.trim()) {
      field.setCustomValidity(field.name === "name" ? "Укажи своё имя." : "Укажи персонажа.");
      field.reportValidity();
      return;
    }
  }

  const data = new FormData(requestForm);
  const contact = data.get("contact").trim();
  const reference = data.get("reference").trim();
  const message = [
    "Привет! Хочу обсудить заказ парика.",
    "Имя: " + data.get("name").trim(),
    contact && "Telegram: " + contact,
    "Персонаж и фандом: " + data.get("character").trim(),
    reference && "Референсы: " + reference
  ].filter(Boolean).join("\n");

  window.location.assign(requestForm.action + "?text=" + encodeURIComponent(message));
});
requestForm.querySelector(".form-submit").disabled = false;

document.querySelector("#year").textContent = new Date().getFullYear();

// Draw only when the relevant page detail first comes into view.
const ornaments = document.querySelectorAll('.section:not(.hero), .advantage-grid, .steps-grid');
if('IntersectionObserver' in window){
  const once = new IntersectionObserver(items=>{
    for(const item of items){
      if(!item.isIntersecting) continue;
      item.target.classList.add('in-view');
      once.unobserve(item.target);
    }
  },{rootMargin:'0px 0px -12% 0px'});
  ornaments.forEach(item=>once.observe(item));
}else ornaments.forEach(item=>item.classList.add('in-view'));

const stage=document.querySelector('.portrait-stage');
function movePortrait(x,y){
  stage.style.setProperty('--x',x);
  stage.style.setProperty('--y',y);
}
stage.addEventListener('pointermove',e=>{
  if(!canMove() || e.pointerType!=='mouse')return;
  const box=stage.getBoundingClientRect();
  movePortrait((e.clientX-box.left)/box.width*2-1,(e.clientY-box.top)/box.height*2-1);
});
stage.addEventListener('pointerleave',()=>movePortrait(0,0));
const referenceField=requestForm.elements.reference;
const count=requestForm.querySelector('.remaining');
function paintForm(){
  const filled=Array.from(requiredFields).filter(el=>el.value.trim()).length;
  requestForm.style.setProperty('--complete',filled/requiredFields.length);
  const left=referenceField.maxLength-referenceField.value.length;
  count.hidden=left>100;
  count.textContent='Осталось символов — '+left;
}
requestForm.addEventListener('input',paintForm);
window.addEventListener('pageshow',paintForm);
paintForm();

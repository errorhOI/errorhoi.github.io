// Each rectangle frames one original phone screenshot within a report page.
const artScreens=[
  [2,793,537,[
    ['Home',44,54,205,433],['New arrivals',255,54,216,433],['Artwork categories',494,54,204,433]]],
  [3,779,469,[
    ['Artwork details',35,45,193,408],['Ratings and reviews',233,44,190,408],['Shopping cart',453,44,191,415]]],
  [4,865,458,[
    ['Checkout',67,16,229,442],['Payment options',311,16,226,373],['Order confirmation',555,16,229,415]]],
  [1,797,505,[
    ['Sign in',39,55,219,430],['Guest browsing',283,55,201,429],['Create an account',527,55,205,431]]],
  [5,799,427,[
    ['Profile',33,44,162,353],['Edit profile',216,44,162,352],['Purchase history',399,48,164,347],['Favourites',582,48,168,350]]],
  [6,845,477,[
    ['Sales dashboard',52,47,166,348],['Add artwork',235,47,165,349],['Update artwork',418,47,170,349],['Remove artwork',601,47,170,350]]],
  [7,851,531,[
    ['Pending orders',89,33,236,488],['Completed orders',331,35,229,486],['Cancelled orders',566,33,230,488]]]
].flatMap(([page,width,height,rects])=>rects.map(([title,x,y,w,h])=>
  ['art-'+page+'.png',title,{width,height,x,y,w,h}]));

function slideMedia([src,caption,crop]) {
  if(!crop)return '<img draggable="false" src="assets/'+src+'" alt="'+caption+'">';
  const {width,height,x,y,w,h}=crop;
  return `<span class="phone-screen" role="img" aria-label="${caption}"
    style="--ratio:${w/h};background-image:url(assets/${src});background-size:${width/w*100}% ${height/h*100}%;background-position:${x/(width-w)*100}% ${y/(height-h)*100}%"></span>`;
}


const projects=[
  {
    id:'sonar', title:'Sonar to 3D',category:'Computer vision · Final-year project',year:'2026', image:'aircraft-view.png',
    demos:[
      ['Open Sonar to 3D','https://sonar-fyp.pages.dev/'],
      ['Open Multi-View','https://sonar-fyp.pages.dev/multi-view']
    ],
    tech:'Raffles University · Stable Diffusion, Depth Anything 3',
    intro:'I explored how to turn a two-dimensional sonar scan into alternative views and a 3D point cloud. I tested the process with shipwrecks and submerged aircraft.',
    work:'I compared the generated views with the reference, looking for changes in the deck, shadows and frame. The images are exploratory reconstructions. Details filled in by the model can differ from the real wreck.',
    photos:[
      ['aircraft-view.png','Aircraft point cloud rendered from the 3D export.'],
      ['wreck-view.png','Point cloud reconstructed from a generated oblique view of the wreck.'],
      ['hull-view.png','Shipwreck point cloud viewed from above.'],
      ['aircraft.jpg','Aircraft image and its estimated depth side by side.'],
      ['aircraft-depth.jpg','Estimated depth of the aircraft and surrounding seabed.'],
      ['wreck.jpg','Oblique view and its estimated depth.'],
      ['wreck-depth.jpg','Estimated depth for the oblique view.'],
      ['hull.jpg','Shipwreck image and its estimated depth.'],
      ['hull-depth.jpg','Estimated depth for the shipwreck.'],
      ['fyp-9.png','Reference image from the shipwreck experiment.'],
      ['fyp-11.png','2D experiment without a negative prompt.'],
      ['fyp-28.png','2D experiment with a negative prompt. Compare the opening on the deck.'],
      ['fyp-19.png','Reference image of the submerged aircraft.'],
      ['fyp-29.png','2D alternative view of the aircraft.']
    ]
  },
  {
    id:'wiz', title:'Wiztask', category:'AI agents & automation',year:'2026',
    tech:'Wizcloud · n8n, PostgreSQL, React',
    intro:'Wiztask’s AI agents help logistics teams match shipping documents across emails and messages and flag missing information. Wizflow is Wizcloud’s name for n8n, the platform that runs these workflows. For example, an agent can check an arrival notice and trigger a workflow to update the shipment record.',
    work:'I built the logic that connected document extraction, agent tasks and workflow execution. When a long PDF lost its last pages during indexing, I split its text into chunks, linked them by ID and checked the reassembled text against the original. I also wrote the user manual. The screens below show the team’s interface.',
    links:[['View Wiztask manual','Wiztask-Manual.pdf?v=wizflow']],
    photos:[['wiz-6.png','How an issue moves through the agent and its sources of information.'],['wiz-10.png','Company setup and workspace details.'],['wiz-14.png','Defining the first issue for an agent.'],['wiz-36.png','Creating an issue and choosing its status.'],['wiz-79.png','Scheduling recurring work.']]
  },
  {
    id:'chess', title:'Chess Robot', category:'Robotics & computer vision',year:'2025',image:'chess.jpg',
    tech:'Team project · YOLOv5, OpenCV, Stockfish, DOBOT',
    intro:'A camera watches a physical chessboard. The software identifies the position, asks Stockfish for a move and tells a DOBOT Magician arm where to place the piece.',
    work:'I used Canny edge detection to prepare images for our recognition pipeline. The team connected the vision output to move selection and calibrated the arm against the board.',
    video:'chess-robot.mp4',
    photos:[['poster.jpg','The robot and chessboard setup.'],['chess-board.jpg','Checking the board position with computer vision.']]
  },
  {
    id:'chef', title:'AI Cooking Assistant',category:'Conversational AI',year:'2025 – 2026',image:'chef.jpg',video:'cooking-demo.mp4',
    tech:'Team project and local extension · Python, JavaScript, Qwen',
    intro:'Ask a cooking question, attach a recipe and listen to the answer. This unofficial chef character started as a university team project.',
    work:'I designed the original chat interface. The local version adds speech, document reading and follow-up questions. For example, you can upload a tea recipe, ask for a summary and then ask how long to steep the ginger.',
    photos:[['chef.jpg','The original two-panel cooking chatbot.'],['chef-13.jpg','Attaching the ginger and lime tea recipe as a PDF.'],['chef-50.jpg','The assistant summarises the recipe and suggests adjustments.']]
  },
  {
    id:'gallery',title:'Artwork Marketplace',category:'Mobile development',year:'2025',image:'gallery.jpg',
    tech:'Team project · Flutter, Dart, Firebase',
    intro:'A mobile marketplace where artists can share their work and people can browse and collect pieces.',
    work:'I built the home page and shopping cart and connected the Flutter interface to Firebase. The screenshots show the wider team’s app, including the buyer journey and artist tools.',
    photos:artScreens
  }
];
const one=s=>document.querySelector(s);
const grid=one('#projects'), detail=one('#detail'),story=one('#story'), viewer=one('#viewer');
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
function cover(item){
  let content=item.image ? '<img alt="" src="assets/'+item.image+'">' : '';
  if(item.id==='wiz') content='<span class="stack"><i></i><i></i><i><svg viewBox="0 0 60 32" style="width:50%;height:auto;stroke:none;fill:#fff"><path d="M0 0h12l6 20L27 0h9L22 32H12zm31 19 9-19h8l-8 19zm-4 13L42 0h12L39 32z"/></svg></i></span>';
  if(item.id==='gallery') content+='<span>Art Market</span>';
  return '<span class="cover '+item.id+'" aria-hidden="true">'+content+'</span>';
}
let stopSlides=()=>{};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSlides()});

function carousel(container, surface, title, length, initial, display) {
  const controls=document.createElement('div');
  controls.className='slide-controls';
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label',title+' slides');
  const play='<svg viewBox="0 0 20 20"><path d="M6 4 16 10 6 16Z" fill="currentColor"/></svg>';
  const pause='<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12" stroke-width="3"/></svg>';
  controls.innerHTML=`<button aria-label="Previous slide"><svg viewBox="0 0 20 20"><path d="m12 4-6 6 6 6"/></svg></button>
    <span aria-live="polite"></span>
    <button aria-label="Next slide"><svg viewBox="0 0 20 20"><path d="m8 4 6 6-6 6"/></svg></button>
    <button aria-label="Play slideshow">${play}</button>`;
  const [prev,next,toggle]=controls.querySelectorAll('button');
  const counter=controls.querySelector('span');
  let position=initial,timer,origin,swiped=false;
  function change(by) {
    position=(position+by+length)%length;
    counter.textContent=(position+1)+' / '+length;
    display(position);
  }
  function stop() {
    clearInterval(timer); timer=null;
    toggle.innerHTML=play;
    toggle.setAttribute('aria-label','Play slideshow');
    counter.setAttribute('aria-live','polite');
  }
  function manual(by){stop();change(by)}
  prev.onclick=()=>manual(-1);
  next.onclick=()=>manual(1);
  toggle.onclick=()=>{
    if(timer){stop();return}
    stopSlides(); stopSlides=stop;
    toggle.innerHTML=pause;
    toggle.setAttribute('aria-label','Pause slideshow');
    counter.setAttribute('aria-live','off');
    change(1);
    timer=setInterval(()=>change(1),4000);
  };
  container.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();manual(e.key==='ArrowRight'?1:-1);
  });
  surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    origin=[e.clientX,e.clientY];swiped=false;
    surface.setPointerCapture(e.pointerId);
  };
  surface.onpointercancel=()=>{origin=null};
  surface.onpointerup=e=>{
    if(!origin||!e.isPrimary)return;
    const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
    origin=null;
    if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){
      swiped=true;manual(dx<0?1:-1);
    }
  };
  surface.addEventListener('click',e=>{
    if(swiped&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
    swiped=false;
  },true);
  surface.ondragstart=()=>false;
  container.append(controls);
  change(0);
}

// The same layered layout is used for the projects and their screenshot galleries.
function deck(root, entries, initial, onOpen, projectsMode=false, autoplay=false){
  const count=entries.length;
  const isPhone=!!entries[0][2];
  const unit=projectsMode?'project':'slide';
  root.classList.add('deck',projectsMode?'showcase':isPhone?'phones':'photos');
  root.setAttribute('aria-roledescription','carousel');
  root.innerHTML=`<div class="stage">
    <button class="deck-arrow previous" aria-label="Previous ${unit}"><svg viewBox="0 0 24 24"><path d="m16 3-9 9 9 9"/></svg></button>
    <div class="track"></div>
    <button class="deck-arrow next" aria-label="Next ${unit}"><svg viewBox="0 0 24 24"><path d="m8 3 9 9-9 9"/></svg></button>
    </div>
    <div class="deck-nav"><div class="dots"></div>
    ${projectsMode?'':'<button class="tour" aria-label="Play slideshow"></button>'}</div>
    <div class="deck-caption" aria-live="polite"></div>`;
  const track=root.querySelector('.track'), dots=root.querySelector('.dots');
  const caption=root.querySelector('.deck-caption'), tour=root.querySelector('.tour');
  let index=initial, interval, start, swiped=false;
  const cards=entries.map((entry,i)=>{
    const card=document.createElement('button');
    card.className='panel';
    card.innerHTML=entry[0];
    card.onclick=()=>{stop(); if(index===i)onOpen(i);else select(i)};
    track.append(card);
    return card;
  });
  const markers=entries.map((entry,i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label','Show '+entry[1]);
    button.onclick=()=>{stop();select(i)};
    dots.append(button);
    return button;
  });
  function select(i){
    index=(i+count)%count;
    cards.forEach((card,j)=>{
      let delta=(j-index+count)%count;
      if(delta>count/2)delta-=count;
      const current=delta===0;
      card.dataset.offset=Math.abs(delta)>2?'away':String(delta);
      card.tabIndex=current?0:-1;
      card.setAttribute('aria-label',(current?(projectsMode?'Open ':'Enlarge '):'Show ')+entries[j][1]);
      markers[j].setAttribute('aria-current',String(current));
      markers[j].tabIndex=current?0:-1;
      markers[j].hidden=count>7 && Math.abs(delta)>2;
    });
    caption.textContent=projectsMode?entries[index][1]:(index+1)+' / '+count+'   ·   '+entries[index][1];
  }
  function step(by){stop();select(index+by)}
  function stop(){
    if(!tour)return;
    clearInterval(interval);interval=null;
    tour.setAttribute('aria-label','Play slideshow');
    tour.innerHTML='<svg viewBox="0 0 20 20"><path d="M6 4 16 10 6 16Z" fill="currentColor"/></svg>';
    caption.setAttribute('aria-live','polite');
  }
  if(tour){
    stop();
    function play(){
      if(interval){stop();return}
      stopSlides();stopSlides=stop;
      tour.innerHTML='<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12" stroke-width="3"/></svg>';
      tour.setAttribute('aria-label','Pause slideshow');
      caption.setAttribute('aria-live','off');
      interval=setInterval(stepAuto,4000);
    }
    tour.onclick=play;
    if(autoplay && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches)play();
    function stepAuto(){select(index+1)}
  }
  root.querySelector('.previous').onclick=()=>step(-1);
  root.querySelector('.next').onclick=()=>step(1);
  root.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    if(track.contains(e.target))cards[index].focus({preventScroll:true});
    else if(dots.contains(e.target))markers[index].focus({preventScroll:true});
  };
  track.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start=[e.clientX,e.clientY];swiped=false;
    e.target.closest('button')?.setPointerCapture(e.pointerId);
  };
  track.onpointercancel=()=>{start=null};
  track.onpointerup=e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)){
      swiped=true;step(dx<0?1:-1);
    }
  };
  track.addEventListener('click',e=>{
    if(swiped&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
    swiped=false;
  },true);
  track.ondragstart=()=>false;
  select(index);
}

function projectLinks(links){
  if(!links)return '';
  return '<div class="actions">'+links.map(([text,url],i)=>
    '<a class="btn '+(i?'':'dark')+'" target="_blank" rel="noopener" href="'+url+'">'+text+' '+arrow+'</a>'
  ).join('')+'</div>';
}

function showProject(item,index,initial=0,slidesOnly=false){
  stopSlides();
  detail.classList.toggle('slideshow',slidesOnly);
  one('#counter').textContent='Project 0'+(index+1)+' / '+String(projects.length).padStart(2,'0')+'   ·   '+item.year;
  const gallery='<section class="gallery-detail" aria-label="'+item.title+' screenshots"></section>';
  const title='<h2 id="project-name">'+item.title+'</h2>';
  if(slidesOnly){
    one('#counter').innerHTML=title;
    story.innerHTML=gallery;
  }else{
  story.innerHTML=title+'<p class="category">'+item.tech+'</p><p>'+item.intro+'</p>'+
    projectLinks(item.demos)+
    (item.id==='sonar'?'<section class="model"></section>':'')+
    (item.video?'<video controls playsinline preload="metadata" poster="assets/'+item.photos[0][0]+'" src="assets/'+item.video+'" aria-label="'+item.title+' demonstration"></video>':'')+
    (item.id==='gallery'?gallery:'')+
    '<p>'+item.work+'</p>'+
    projectLinks(item.links)+
    (item.id==='gallery'?'':gallery);
  }
  function enlarge(photo){
    stopSlides();
    one('#large').innerHTML=slideMedia(photo);
    viewer.showModal();
  }
  const slides=story.querySelector('.gallery-detail');
  deck(slides,item.photos.map(photo=>[slideMedia(photo),photo[1],photo[2]]),initial,i=>enlarge(item.photos[i]),false,slidesOnly);
  detail.showModal();
  detail.scrollTop=0;
  if(slidesOnly){
    slides.tabIndex=-1;
    slides.focus({preventScroll:true});
    return;
  }
  if(item.id==='sonar'){
    const model=item.photos[initial][0].split(/[.-]/)[0];
    pointViewer(story.querySelector('.model'),['hull','wreck','aircraft'].includes(model)?model:'aircraft',enlarge);
  }
}

const showcase=one('#showcase');
deck(showcase,projects.map(item=>[
  cover(item)+'<span class="panel-copy"><strong>'+item.title+arrow+'</strong><span>'+item.category+'</span></span>',
  item.title
]),0,i=>showProject(projects[i],i),true);


projects.forEach((item,index)=>{
  const card=document.createElement('article');
  card.className='project';
  card.innerHTML='<div class="card-media"><button class="open-card" aria-haspopup="dialog"></button></div>'+
    '<button class="card-title" aria-haspopup="dialog"><span class="project-line">'+item.title+arrow+'</span><span class="category">'+item.category+'</span></button>';
  const media=card.querySelector('.card-media'), surface=card.querySelector('.open-card');
  const hasCover=item.photos[0][0]!==item.image;
  const slides=hasCover?[null,...item.photos]:item.photos;
  let current=0;
  carousel(media,surface,item.title,slides.length,0,i=>{
    current=Math.max(0,i-Number(hasCover));
    surface.innerHTML=i===0?cover(item):'<span class="cover preview">'+slideMedia(slides[i])+'</span>';
    surface.setAttribute('aria-label','Open '+item.title+(slides[i]?' · '+slides[i][1]:''));
  });
  surface.onclick=card.querySelector('.card-title').onclick=()=>showProject(item,index,current);
  grid.append(card);
});

for(const dialog of [detail,viewer]){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
}
const projectLinksByHash={
  '#wiztask':'wiz',
  '#sonar':'sonar',
  '#sonar-slideshow':'sonar',
  '#artwork-slideshow':'gallery'
};
detail.onclose=()=>{
  stopSlides();
  story.querySelector('video')?.pause();
  story.replaceChildren();
  if(projectLinksByHash[location.hash])history.replaceState(null,'','#work');
};
function openProjectLink(){
  const index=projects.findIndex(item=>item.id===projectLinksByHash[location.hash]);
  if(index<0)return;
  const slidesOnly=location.hash.endsWith('-slideshow');
  showProject(projects[index],index,0,slidesOnly);
  if(location.hash==='#sonar')detail.scrollTop=story.querySelector('.model').offsetTop-detail.querySelector('.bar').offsetHeight;
}
window.addEventListener('hashchange',openProjectLink);
openProjectLink();
document.querySelectorAll('[data-view]').forEach(button=>{
  button.onclick=()=>{
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    stopSlides();
    grid.hidden=button.dataset.view==='carousel';
    showcase.hidden=!grid.hidden;
    grid.classList.toggle('list',button.dataset.view==='list');
  };
});


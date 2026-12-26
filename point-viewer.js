// The DA3 exports use a single GLB POINTS primitive with float positions and RGBA bytes.
function readCloud(bytes) {
  const size = new DataView(bytes).getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size)));
  const primitive = gltf.meshes[0].primitives[0];
  if (primitive.mode !== 0) throw Error('Expected a point cloud');
  function attribute(name, Type, components) {
    const a = gltf.accessors[primitive.attributes[name]];
    const view = gltf.bufferViews[a.bufferView];
    const offset = 28 + size + (view.byteOffset || 0) + (a.byteOffset || 0);
    return new Type(bytes, offset, a.count * components);
  }
  const xyz = attribute('POSITION', Float32Array, 3);
  const colors = attribute('COLOR_0', Uint32Array, 1);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity,-Infinity,-Infinity];
  for (let i=0;i<xyz.length;i++) {
    const axis=i%3;
    min[axis]=Math.min(min[axis],xyz[i]);
    max[axis]=Math.max(max[axis],xyz[i]);
  }
  for (let i=0;i<xyz.length;i++) xyz[i]-=(min[i%3]+max[i%3])/2;
  return {xyz,colors};
}

function pointViewer(box, initial, enlarge) {
  const views = {
    aircraft:{angles:[22,28], scan:'aircraft-sonar.jpg', alt:'Sonar scan of a submerged aircraft and its shadow'},
    wreck:{angles:[-15,-15], scan:'wreck-sonar.png', alt:'Sonar scan of the wreck before the oblique view was generated'},
    hull:{angles:[15,20], scan:'hull-sonar.jpg', alt:'Sonar scan of a curved ship hull below a large acoustic shadow'}
  };
  box.innerHTML = `
    <div class="model-head"><h3>Sonar comparison</h3>
      <div class="model-options" role="group" aria-label="Point cloud model">
        <button data-model="aircraft">Aircraft</button>
        <button data-model="wreck">Oblique view</button>
        <button data-model="hull">Shipwreck</button>
      </div>
    </div>
    <div class="comparison">
      <figure>
        <figcaption>Original sonar</figcaption>
        <button class="scan" aria-label="Enlarge original sonar" aria-haspopup="dialog">
          <img width="640" height="640" alt="">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>
        </button>
      </figure>
      <figure>
        <figcaption>3D point cloud</figcaption>
        <canvas width="640" height="640" tabindex="0" aria-label="Rotate model by dragging or using the arrow keys"></canvas>
        <img class="fallback" alt="Point cloud preview" hidden>
      </figure>
    </div>
    <div class="model-tools"><span role="status"></span>
    <div><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button>Reset</button></div></div>`;
  const canvas=box.querySelector('canvas');
  let selected=initial||'aircraft';
  const choices=box.querySelectorAll('[data-model]');
  const status=box.querySelector('[role=status]'), fallback=box.querySelector('.fallback');
  const scan=box.querySelector('.scan img');
  box.querySelector('.scan').onclick=()=>enlarge([views[selected].scan,views[selected].alt]);
  const ctx=canvas.getContext('2d',{alpha:false});
  const w=canvas.width,h=canvas.height;
  const frame=ctx.createImageData(w,h), pixels=new Uint32Array(frame.data.buffer);
  const depth=new Float32Array(w*h);
  let cloud, yaw, pitch, zoom, scale, drag, pending, version=0;
  function render(){
    pending=false;
    if (!cloud || !box.isConnected) return;
    const {xyz,colors}=cloud;
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
    const size=zoom>1.5?3:2;
    pixels.fill(0xff101010);
    depth.fill(-Infinity);
    // Fit the initial orientation only, so drag rotations keep a stable scale.
    if (!scale) {
      let maxX=0,maxY=0;
      for(let i=0;i<xyz.length;i+=3){
        const x=xyz[i], y=xyz[i+1], z=xyz[i+2];
        maxX=Math.max(maxX,Math.abs(a*x+b*z));
        maxY=Math.max(maxY,Math.abs(c*y-d*(a*z-b*x)));
      }
      scale=.46*Math.min(w/maxX,h/maxY);
    }
    const s=scale*zoom;
    for(let i=0,j=0;i<xyz.length;i+=3,j++){
      const x=xyz[i], y=xyz[i+1], z=xyz[i+2], rz=a*z-b*x;
      const col=Math.round(w/2+s*(a*x+b*z));
      const row=Math.round(h/2-s*(c*y-d*rz));
      if(col<0||row<0||col>w-size||row>h-size)continue;
      const distance=c*rz+d*y;
      for(let dy=0;dy<size;dy++)for(let dx=0;dx<size;dx++){
        const k=(row+dy)*w+col+dx;
        if(distance>depth[k]){depth[k]=distance;pixels[k]=colors[j]}
      }
    }
    ctx.putImageData(frame,0,0);
  }
  function update(){
    if(!pending){pending=true;requestAnimationFrame(render)}
  }
  function reset(){
    [yaw,pitch]=views[selected].angles.map(x=>x*Math.PI/180);
    scale=0; zoom=1; update();
  }
  function resize(factor){zoom=Math.max(.4,Math.min(4,zoom*factor));update()}
  const buttons=box.querySelectorAll('.model-tools button');
  buttons[0].onclick=()=>resize(.8);
  buttons[1].onclick=()=>resize(1.25);
  buttons[2].onclick=reset;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    yaw+=(e.clientX-drag[0])*5/canvas.clientWidth;
    pitch+=(e.clientY-drag[1])*5/canvas.clientWidth;
    drag=[e.clientX,e.clientY];update();
  };
  canvas.onkeydown=e=>{
    switch(e.key){
      case 'ArrowLeft':yaw-=.15;break;
      case 'ArrowRight':yaw+=.15;break;
      case 'ArrowUp':pitch-=.15;break;
      case 'ArrowDown':pitch+=.15;break;
      case '+': case '=':resize(1.25);break;
      case '-':resize(.8);break;
      case 'Home':reset();break;
      default:return;
    }
    e.preventDefault();update();
  };
  async function load(){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.model===selected)));
    const current=++version, path='assets/'+selected;
    scan.alt=views[selected].alt;
    scan.src='assets/'+views[selected].scan;
    status.textContent='Loading points…';
    cloud=null;
    canvas.hidden=true;fallback.hidden=false;
    fallback.src=path+'-view.png';
    buttons.forEach(b=>b.disabled=true);
    try{
      const response=await fetch(path+'.glb');
      if(!response.ok)throw Error('Model unavailable');
      const data=await response.arrayBuffer();
      if(version!==current||!box.isConnected)return;
      cloud=readCloud(data);
      reset();
      canvas.hidden=false;fallback.hidden=true;
      buttons.forEach(b=>b.disabled=false);
      status.textContent=cloud.colors.length.toLocaleString('en')+' points · Drag to rotate';
    }catch{
      if(version===current)status.textContent='Static preview · 3D model unavailable';
    }
  }
  for (const option of choices) option.onclick=()=>{
    if(selected===option.dataset.model)return;
    selected=option.dataset.model;load();
  };
  load();
}

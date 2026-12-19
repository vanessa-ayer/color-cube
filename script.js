import * as THREE from './vendor/three.module.min.js';
import { FACES, PALETTES } from './palettes.js';

const $ = id => document.getElementById(id);
const STORAGE = 'color-cube.preferences.v1';
const themes = ['light','dark','bubblegum'];
const hex = /^#[\da-f]{6}$/i;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORAGE) ?? '{}') || {}; } catch {}
const initialPalette = PALETTES.find(p => p.id === saved.palette) ?? PALETTES[0];
const validColors = Array.isArray(saved.colors) && saved.colors.length === 6 && saved.colors.every(c => typeof c === 'string' && hex.test(c));
const state = {
  theme: themes.includes(saved.theme) ? saved.theme : 'dark',
  palette: initialPalette.id,
  colors: validColors ? saved.colors.map(c => c.toUpperCase()) : [...initialPalette.colors],
  speed: Number.isFinite(saved.speed) ? Math.min(100, Math.max(10, Math.round(saved.speed / 5) * 5)) : 65,
  mode: 'auto',
  paused: reducedMotion.matches,
  showcase: false
};
let renderer, scene, camera, cube, resizeObserver, lastFrame = 0, dirty = true;
const materials = [];
const baseOrientation = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.38, 0.65, 0.10,'XYZ'));
const axisX = new THREE.Vector3(1,0,0), axisY = new THREE.Vector3(0,1,0);
const tempQuat = new THREE.Quaternion();
// One repeating tumble: two yaw turns, a full pitch turn, and a gentle roll.
const autoOrigin = baseOrientation.clone();
const autoEuler = new THREE.Euler(0,0,0,'YXZ');
const autoQuat = new THREE.Quaternion();
let autoPhase = 0;
function loopSeconds(speed) { return 14 - (speed-10)/90*10; }
function updateBannerGuide() {
  $('showcase-instructions').textContent = 'record the frame only · 1280 × 320 px · approx. '+loopSeconds(state.speed).toFixed(1)+'s per loop · esc to exit';
}
function autoTumble(dt) {
  autoPhase = (autoPhase + dt/loopSeconds(state.speed)) % 1;
  const angle = autoPhase*Math.PI*2;
  autoEuler.set(angle, angle*2, Math.sin(angle)*.65, 'YXZ');
  autoQuat.setFromEuler(autoEuler);
  cube.quaternion.copy(autoOrigin).premultiply(autoQuat).normalize();
  dirty=true;
}

function persist() {
  try { localStorage.setItem(STORAGE,JSON.stringify({theme:state.theme,palette:state.palette,colors:state.colors,speed:state.speed})); } catch {}
}
function announce(text) { $('sr-status').textContent = text; }
function isCustom() { return state.colors.some((c,i) => c.toUpperCase() !== PALETTES.find(p=>p.id===state.palette).colors[i].toUpperCase()); }
function applyTheme(value, notify = true) {
  state.theme = value;
  document.documentElement.dataset.theme = value;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  document.querySelectorAll('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.themeChoice===value)));
  if (notify) announce(value+' theme selected');
  persist();
}
function renderColors() {
  state.colors.forEach((color,i) => {
    materials[i]?.color.set(color);
    const swatch = $('swatch-'+i);
    if (swatch) { swatch.style.backgroundColor=color; swatch.title=FACES[i]+': '+color; swatch.setAttribute('aria-label', FACES[i]+' '+color); }
    const picker = $('picker-'+i);
    if (picker) picker.value=color.toLowerCase();
    const field=$('hex-'+i);
    if (field && document.activeElement!==field) {field.value=color;field.setAttribute('aria-invalid','false');}
  });
  $('palette-select').value = isCustom() ? 'custom' : state.palette;
  dirty=true; persist();
}
function setPalette(id) {
  const p=PALETTES.find(p=>p.id===id);
  if (!p) return;
  state.palette=p.id; state.colors=[...p.colors];
  renderColors(); announce(p.name+' palette selected');
}
function shuffle() {
  const other=PALETTES.filter(p=>p.id!==state.palette);
  setPalette(other[Math.floor(Math.random()*other.length)].id);
}
function updateColor(i,color) {
  if (!hex.test(color)) return;
  state.colors[i]=color.toUpperCase();
  renderColors();
}
function setMode(mode) {
  if(mode==='auto' && state.mode!=='auto' && cube) {autoOrigin.copy(cube.quaternion);autoPhase=0;}
  state.mode=mode;
  if(mode==='auto') state.paused=false;
  updateRotationUI();
  announce(mode+' rotation');
}
function updateRotationUI() {
  const auto=state.mode==='auto';
  $('auto').setAttribute('aria-pressed',String(auto));
  $('manual').setAttribute('aria-pressed',String(!auto));
  $('speed-controls').hidden=!auto;
  $('manual-hint').hidden=auto;
  $('pause').hidden=!auto;
  $('pause').textContent=state.paused?'resume':'pause';
  $('pause').setAttribute('aria-pressed',String(state.paused));
  $('mode-text').textContent=!auto?'manual rotation':state.paused?'rotation paused':'auto rotation';
  $('mode-indicator').dataset.state=auto&&state.paused?'paused':state.mode;
  $('canvas-host').style.touchAction=auto?'pan-y':'none';
  dirty=true;
}
function togglePause() {
  if(state.mode==='manual') {setMode('auto');return;}
  state.paused=!state.paused; updateRotationUI();
  announce(state.paused?'rotation paused':'rotation resumed');
}
function setSpeed(value) {
  state.speed=Number(value);$('speed').value=String(state.speed);$('speed-value').value=state.speed+'%';
  $('speed').setAttribute('aria-valuetext',state.speed+' percent');
  $('speed').style.setProperty('--progress',((state.speed-10)/90*100)+'%');
  updateBannerGuide();
  persist();
}
function rotateBy(dx,dy) {
  if(!cube)return;
  cube.quaternion.premultiply(tempQuat.setFromAxisAngle(axisY,dx));
  cube.quaternion.premultiply(tempQuat.setFromAxisAngle(axisX,dy));
  cube.quaternion.normalize();dirty=true;
}
function reset() {
  cube?.quaternion.copy(baseOrientation);
  autoOrigin.copy(baseOrientation);autoPhase=0;
  dirty=true;announce('view reset');
}
function setShowcase(value) {
  state.showcase=value;
  document.body.classList.toggle('showcase',value);
  $('showcase-toolbar').hidden=!value;
  $('showcase-instructions').hidden=!value;
  $('showcase').setAttribute('aria-pressed',String(value));
  announce(value?'banner showcase. four to one frame. press escape to exit.':'workstation restored');
  requestAnimationFrame(()=>{resize();$(value?'exit-showcase':'showcase').focus({preventScroll:true});});
}
function initControls() {
  const select=$('palette-select');
  for(const p of PALETTES) select.add(new Option(p.name,p.id));
  const customOption=new Option('custom variation','custom');
  customOption.disabled=true;select.add(customOption);
  FACES.forEach((face,i)=>{
    const swatch=document.createElement('div');swatch.className='swatch';swatch.id='swatch-'+i;swatch.setAttribute('role','img');$('swatches').append(swatch);
    const wrapper=document.createElement('div');wrapper.className='face-control';
    const label=document.createElement('label');label.htmlFor='hex-'+i;label.textContent=face;
    const picker=document.createElement('input');picker.type='color';picker.id='picker-'+i;picker.setAttribute('aria-label',face+' color picker');
    const input=document.createElement('input');input.type='text';input.id='hex-'+i;input.maxLength=7;input.spellcheck=false;input.autocomplete='off';input.setAttribute('aria-label',face+' hex color');input.setAttribute('aria-invalid','false');
    picker.addEventListener('input',()=>updateColor(i,picker.value));
    input.addEventListener('input',()=>{
      const color=input.value.trim();
      input.setAttribute('aria-invalid',String(!hex.test(color)));
      if(hex.test(color))updateColor(i,color);
    });
    input.addEventListener('blur',()=>{input.value=state.colors[i];input.setAttribute('aria-invalid','false');});
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();input.blur();}});
    wrapper.append(label,picker,input);$('face-colors').append(wrapper);
  });
  document.querySelectorAll('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.themeChoice)));
  select.addEventListener('change',()=>setPalette(select.value));
  $('shuffle').addEventListener('click',shuffle);
  $('restore-palette').addEventListener('click',()=>setPalette(state.palette));
  $('auto').addEventListener('click',()=>setMode('auto'));
  $('manual').addEventListener('click',()=>{setMode('manual');$('canvas-host').focus({preventScroll:true});});
  $('pause').addEventListener('click',togglePause);
  $('reset').addEventListener('click',reset);
  $('speed').addEventListener('input',()=>setSpeed($('speed').value));
  $('showcase').addEventListener('click',()=>setShowcase(true));
  $('exit-showcase').addEventListener('click',()=>setShowcase(false));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&state.showcase){e.preventDefault();setShowcase(false);return;}
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    if((e.key===' '||e.key==='Enter')&&e.target.closest?.('button,a,summary'))return;
    const key=e.key.toLowerCase();
    if(['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
      e.preventDefault();
      if(state.mode!=='manual')setMode('manual');
      const step=.13;
      rotateBy(key==='arrowleft'?-step:key==='arrowright'?step:0,key==='arrowup'?-step:key==='arrowdown'?step:0);
      return;
    }
    const actions={' ':togglePause,m:()=>setMode(state.mode==='auto'?'manual':'auto'),r:reset,p:shuffle,t:()=>applyTheme(themes[(themes.indexOf(state.theme)+1)%themes.length]),f:()=>setShowcase(!state.showcase)};
    if(actions[key]&&!e.repeat){e.preventDefault();actions[key]();}
  });
  reducedMotion.addEventListener?.('change',e=>{if(e.matches){state.paused=true;updateRotationUI();}});
  applyTheme(state.theme,false);renderColors();setSpeed(state.speed);updateRotationUI();
}

function buildCube() {
  const cubieGeo=new THREE.BoxGeometry(.94,.94,.94);
  const bodyMat=new THREE.MeshStandardMaterial({color:0x17151b,roughness:.9,metalness:0});
  const stickerGeo=new THREE.PlaneGeometry(.79,.79);
  state.colors.forEach(c=>materials.push(new THREE.MeshStandardMaterial({color:c,roughness:.85,metalness:0,flatShading:true})));
  cube=new THREE.Group();
  const stickerOffset=.473;
  function sticker(parent,index,x,y,z,rx,ry) {
    const mesh=new THREE.Mesh(stickerGeo,materials[index]);
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);
    parent.add(mesh);
  }
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    if(x===0&&y===0&&z===0)continue;
    const piece=new THREE.Mesh(cubieGeo,bodyMat);piece.position.set(x,y,z);cube.add(piece);
    if(z===1)sticker(piece,0,0,0,stickerOffset,0,0);
    if(z===-1)sticker(piece,1,0,0,-stickerOffset,0,Math.PI);
    if(x===-1)sticker(piece,2,-stickerOffset,0,0,0,-Math.PI/2);
    if(x===1)sticker(piece,3,stickerOffset,0,0,0,Math.PI/2);
    if(y===1)sticker(piece,4,0,stickerOffset,0,-Math.PI/2,0);
    if(y===-1)sticker(piece,5,0,-stickerOffset,0,Math.PI/2,0);
  }
  cube.quaternion.copy(baseOrientation);
  scene.add(cube);
}
function resize(){
  if(!renderer)return;
  const host=$('canvas-host'),w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  const aspect=w/h;
  const span=(state.showcase?7.4:5.8)*Math.max(1,1/aspect);
  camera.left=-span*aspect/2;camera.right=span*aspect/2;
  camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();
  // Deliberately low resolution: nearest-neighbor CSS scaling gives the crisp pixel look.
  renderer.setSize(Math.max(1,Math.round(w*.43)),Math.max(1,Math.round(h*.43)),false);
  dirty=true;
}
function animate(time){
  requestAnimationFrame(animate);
  const dt=lastFrame?Math.min((time-lastFrame)/1000,.05):0;
  lastFrame=time;
  if(state.mode==='auto'&&!state.paused){
    autoTumble(dt);
  }
  if(dirty){renderer.render(scene,camera);dirty=false;}
}
function init3D(){
  scene=new THREE.Scene();
  camera=new THREE.OrthographicCamera(-3,3,3,-3,.1,100);
  camera.position.set(0,0,10);camera.lookAt(0,0,0);
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.NoToneMapping;
  $('canvas-host').append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  $('canvas-host').setAttribute('tabindex','0');
  $('canvas-host').setAttribute('aria-label','interactive 3d cube. drag or use arrow keys to rotate.');
  scene.add(new THREE.HemisphereLight(0xffffff,0x9690ba,2.2));
  const light=new THREE.DirectionalLight(0xfff1e8,2.1);light.position.set(-4,6,7);scene.add(light);
  const fill=new THREE.DirectionalLight(0xd6e2ff,.5);fill.position.set(5,-1,-3);scene.add(fill);
  buildCube();resize();
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe($('canvas-host'));
  const host=$('canvas-host');
  let drag=null;
  host.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.pointerType==='touch'&&state.mode==='auto')return;
    if(state.mode!=='manual')setMode('manual');
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    host.setPointerCapture(e.pointerId);host.classList.add('dragging');host.focus({preventScroll:true});
  });
  host.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    rotateBy((e.clientX-drag.x)*.008,(e.clientY-drag.y)*.008);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  const finish=e=>{if(drag?.id===e.pointerId){drag=null;host.classList.remove('dragging');}};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(event,finish);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();state.paused=true;updateRotationUI();$('render-error').hidden=false;});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{$('render-error').hidden=true;dirty=true;});
  requestAnimationFrame(animate);
}

initControls();
try{init3D();}catch(error){console.error('color cube rendering could not start:',error);$('render-error').hidden=false;announce('webgl is unavailable');}

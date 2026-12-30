// Independent shell so the assembled phone stays intact during the teardown.
const handset = new T.Group();
scene.add(handset);
let paired = true, finish;
function makeHandset() {
  handset.traverse(m => {
    if (!m.material) return;
    if (!m.userData.shared) {
      m.geometry.dispose();
      m.material.map?.dispose();
    }
    m.material.dispose();
  });
  handset.clear();
  const previous = g;
  g = handset;
  const radius = fan || index===12 ? .16 : .47;
  const steel = 0x78818d, edge=0xd4d9e0, ink=0x10141a;
  const shell = groups[11].children[0].material.color;
  box(3.09,6.5,.32,0,0,0,steel,radius);
  for(const sign of [-1,1]){
    box(3.08,6.49,.027,0,0,sign*.155,edge,radius);
    for(const y of [-2.42,2.42]) box(.018,.048,.3,sign*1.554,y,0,ink,.006);
    for(let j=0;j<5;j++) box(.066,.026,.082,sign*(.61+j*.118),-3.26,0,ink);
  }
  box(.48,.035,.126,0,-3.263,0,ink);
  box(.32,.042,.03,0,-3.265,0,steel);
  box(.076,.74,.112,1.568,1.26,0,edge);
  box(.077,.38,.11,1.568,.35,0,0xff581a);
  box(.073,.46,.105,-1.568,1.42,0,steel);
  finish=box(3.015,6.415,.05,0,0,.19,shell,radius);
  // Camera rings and lens positions follow the open model.
  for(const id of [5,11]){
    for(const m of groups[id].children){
      if(id===11 && (m===groups[id].children[0] || m.material.map))continue;
      const copy=m.clone();
      copy.userData.shared=true;
      copy.material=m.material.clone();
      copy.material.clippingPlanes=null;
      copy.position.z-=.224;
      g.add(copy);
    }
  }
  if(fan){
    box(1.08,6.34,.012,-.94,0,.226,0x161c25,.075);
    box(.022,6.3,.012,-.37,0,.232,0xc5cbd2);
    box(.055,1.16,.014,-.37,-2.44,.244,0xff5413);
    for(let i=0;i<13;i++)box(.64,.025,.012,-.94,-2.8+i*.081,.241,steel).rotation.z=-.2;
    disc(.37,.024,.85,2.34,.24,ink);
    ring(.34,.014,.85,2.34,.26,0xfc5c19);
    for(let i=0;i<15;i++){
      let a=i*Math.PI*2/15;
      box(.19,.035,.012,.85+.188*Math.cos(a),2.34+.188*Math.sin(a),.266,steel).rotation.z=a+.47;
    }
    disc(.09,.022,.85,2.34,.272,edge);
    label('10',.62,-1.72,.247,1.47,'#8390a1');
  }
  label(p.b.toUpperCase(),fan?.54:0,fan?-2.18:-1.95,.25,1.35,fan?'#ffffff':'#202631');
  // Rounded OLED with procedural light ribbons on the front glass.
  box(3.045,6.46,.035,0,0,-.19,0x080b11,radius);
  const display=box(2.91,6.31,.012,0,0,-.219,0xffffff,radius-.058);
  const panel=document.createElement('canvas');
  panel.width=512;panel.height=1100;
  const c=panel.getContext('2d');
  c.fillStyle='#09192e';c.fillRect(0,0,512,1100);
  for(let j=0;j<4;j++){
    const grad=c.createLinearGradient(0,100+j*215,400,490+j*215);
    grad.addColorStop(0,j%2?'#ff712d':'#78f0ff');
    grad.addColorStop(.36,j%2?'#bb3545':'#385cca');
    grad.addColorStop(1,'#07132d');
    c.fillStyle=grad;c.beginPath();c.moveTo(0,60+j*210);
    c.bezierCurveTo(210,600+j*150,360,j*190,512,300+j*175);
    c.lineTo(512,1100);c.lineTo(0,1100);c.fill();
  }
  const uv=display.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5-uv.getX(i)/2.91,.5+uv.getY(i)/6.31);
  display.material.dispose();
  display.material=new T.MeshBasicMaterial({map:new T.CanvasTexture(panel)});
  disc(.065,.03,0,2.955,-.239,ink);
  box(.91,.034,.02,0,-2.99,-.24,0xf6f6fc);
  handset.traverse(m=>{
    if(!m.material)return;
    if(!m.userData.shared)m.userData.id=m.position.z<-.17?0:m.position.z>.17?11:1;
    if(!m.material.map){
      Object.assign(m.material,{envMap:env,combine:T.MixOperation,reflectivity:m===finish?.18:.29,shininess:115});
    }
  });
  g=previous;
}
function positionPair(){
  const visible=paired&&t>0&&!solo&&!lab.cut&&!lab.ruler&&!lab.demo&&!lab.free&&!lab.layers;
  handset.visible=visible;
  root.position.x=visible?1.82:0;
  handset.position.x=-4.03;
  handset.quaternion.copy(root.quaternion);
  handset.rotateY(.23*Math.sin(-root.rotation.y));
  if(!visible)return 1;
  return Math.min(.95,cam.right/7.35);
}
$('pair').onclick=()=>{
  paired=!paired;
  $('pair').setAttribute('aria-pressed',String(paired));
  $('pair').classList.toggle('active',paired);
  if(solo)$('solo').click();
  cleanScene();
  mode(paired?100:50);
  reset();
};

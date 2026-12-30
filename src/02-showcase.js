// iPhone 15 Pro only. Axes in Apple's rear view, millimetres from top left.
// Source and photo attribution in THIRD_PARTY.md.
const handset = new T.Group();
scene.add(handset);
let paired = false, preferPair = true;
const isPro = () => p.n === "iPhone 15 Pro";
const photoURL = 'assets/iphone15pro.jpg';
const referencePhoto = new T.TextureLoader().load(photoURL,()=>{dirty=true});
function photoSurface(m, front, width, height) {
  const uv=m.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const u=.5+(front?-1:1)*uv.getX(i)/width;
    const v=.5-uv.getY(i)/height;
    // Project each face from the licensed 4:3 photograph.
    uv.setXY(i,((front?274:68)-v+(front?155:153)*u+v*u*2)/500,
      1-((front?28:29)+v*324)/375);
  }
  m.material.dispose();
  m.material=new T.MeshBasicMaterial({map:referencePhoto,side:T.DoubleSide});
  m.userData.photo=true;
}
function proExterior() {
  const mm=6.5/146.6, w=70.6*mm, d=8.25*mm, r=.525;
  const x=n=>(n-35.3)*mm,y=n=>(73.3-n)*mm;
  const titanium=0x43474e,black=0x090b11;
  const rear=.412, front=rear-d;
  // The teaching internals use expanded depth. Bring the skin and frame
  // to scale in the assembled copy without compressing individual lenses.
  for(const id of [0,1,5,11]){
    g=groups[id];
    g.children.forEach(m=>{m.geometry.dispose();m.material.map?.dispose();m.material.dispose()});
    g.clear();
  }
  g=groups[0];
  photoSurface(box(w-.04,6.46,.026,0,0,-.224,black,r),true,w,6.5);
  g=groups[1];
  box(w,6.5,d-.052,0,0,-.03,titanium,r);
  for(const sign of [-1,1]){
    for(const h of [17.24,129.36])box(.022,.042,.29,sign*w/2,y(h),-.03,0x20232a);
  }
  for(const [sign,h,len] of [[1,31.67,6],[1,45.22,11],[1,59.42,11],[-1,56.17,17.7]])
    box(.047,len*mm,.122,sign*(w/2+.014),y(h),-.03,0x7f8286,.02);
  box(6.5*mm,.035,.113,0,-3.26,-.03,black);
  for(let sign of [-1,1])for(let i=0;i<(sign===1?3:5);i++)
    disc(.033,.025,sign*(.36+i*.12),-3.266,-.03,black).rotation.x=0;
  g=groups[11];
  photoSurface(box(w-.04,6.46,.026,0,0,rear-.013,titanium,r),false,w,6.5);
  box(37.6*mm,38.1*mm,.078,x(23.5),y(23.79),rear+.04,0x32363c,.39);
  g=groups[5];
  for(const [cx,cy] of [[14.17,14.17],[14.17,33.41],[32.16,23.79]]){
    let a=x(cx),b=y(cy);
    disc(8.1*mm,.095,a,b,.534,titanium);
    ring(.34,.016,a,b,.579,0x898986);
    disc(.324,.014,a,b,.584,black);
    ring(.246,.009,a,b,.592,0x22262e);
    disc(.144,.012,a,b,.594,0x101327);
    ring(.114,.01,a,b,.6,0x243047);
    disc(.074,.008,a,b,.603,0x06060c);
    disc(.026,.006,a-.046,b+.053,.61,0x62799b);
  }
  disc(.148,.02,x(32.16),y(10.22),.499,0xe4ddc9);
  disc(.151,.02,x(32.16),y(37.3),.499,0x15161b);
  disc(.026,.02,x(38.3),y(33.8),.5,black);
}
function makeHandset(){
  handset.traverse(m=>m.material?.dispose());
  handset.clear();
  if(!hasExterior())return;
  const [h,,depth]=surfaces[p.n]?.size||[146.6,70.6,8.25];
  for(const id of [0,1,5,11]){
    const group=groups[id];
    for(const m of group.children){
      if(!m.material)continue;
      const copy=m.clone();
      copy.material=m.material.clone();
      if(m.userData.photo){
        copy.material.onBeforeCompile=m.material.onBeforeCompile;
        copy.material.customProgramCacheKey=m.material.customProgramCacheKey;
      }
      copy.material.clippingPlanes=null;
      if(id===0)copy.position.z=.412-depth*6.5/h+.013;
      if(id===1)copy.position.z+=.442-depth*6.5/h/2;
      handset.add(copy);
    }
  }
}
function positionPair(){
  const visible=paired&&t>0&&!solo&&!lab.cut&&!lab.ruler&&!lab.demo&&!lab.free&&!lab.layers;
  handset.visible=visible;
  root.position.x=visible?1.82:0;
  handset.position.x=-4.03;
  handset.quaternion.copy(root.quaternion);
  handset.rotateY(.52*Math.sin(-root.rotation.y));
  return visible?Math.min(.95,cam.right/7.35):1;
}
function configureExterior(){
  paired=hasExterior()&&preferPair;
  $('pair').hidden=!hasExterior();
  const available=Boolean(verifiedPhotos[p.n]);
  $('realPhoto').hidden=!available;
  $('referenceSource').hidden=available;
  $('referenceSource').href=p.url;
  $('photoGallery').replaceChildren();
  if ($('photoDialog').open) $('photoDialog').close();
  $('paintLabel').hidden=hasExterior();
  $('pair').setAttribute('aria-pressed',String(paired));
  $('pair').classList.toggle('active',paired);
}
$('photoCount').textContent='('+Object.keys(verifiedPhotos).length+')';
$('realPhoto').onclick=()=>{
  const captions={front:'Вид спереди',rear:'Вид сзади',both:'Вид сзади и спереди'};
  $('photoTitle').textContent=p.n;
  const gallery=$('photoGallery');
  gallery.replaceChildren();
  function link(url,text){
    const a=document.createElement('a');
    a.href=url;
    a.target='_blank';
    a.rel='noopener';
    a.textContent=text;
    return a;
  }
  for(const entry of verifiedPhotos[p.n]){
    const figure=document.createElement('figure');
    const image=document.createElement('img');
    const caption=document.createElement('figcaption');
    const file='assets/'+entry.file;
    image.alt=p.n+' · '+captions[entry.view];
    image.src=file;
    const full=link(file,'');
    full.title='Увеличить фото';
    full.append(image);
    const license=entry.licenseLabel || (entry.license.includes('/by-sa/')?'CC BY-SA 4.0':'CC BY 4.0');
    caption.append(captions[entry.view]+' · ',link(entry.source,entry.artist),' · ',link(entry.license,license));
    figure.append(full,caption);
    gallery.append(figure);
  }
  $('photoDialog').showModal();
};
$('pair').onclick=()=>{
  preferPair=!paired;
  configureExterior();
  if(solo)$('solo').click();
  cleanScene();
  mode(paired?100:50);
  reset();
};

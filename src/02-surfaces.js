// Dimensions in millimetres. Crop rectangles are fractions of the source photo.
// Each raised part samples the same photograph as the glass beneath it.
const surfaces = {
  'Pixel 8': {
    size:[150.5,70.8,8.9], radius: .36, metal:0xc6b6a6,
    front:[62/266,45/400,150/266,327/400],
    rear:[56/266,40/400,147/266,315/400],
    bars:[[.5,.14,.997,.142,.105,.04]],
    lenses:[],
    keys:[[-1,.275,.081],[-1,.44,.136]]
  },
  'iPhone 15 Plus': {
    size:[160.9,77.8,7.8],radius:.5,metal:0x899784,
    front:[220/400,9/300,134/400,282/300],
    rear:[46/400,10/300,133/400,280/300],
    bars:[[.22,.116,.413,.22,.058,.27]],
    lenses:[[.131,.067,.091],[.305,.146,.091]],
    keys:[[1,.21,.045],[1,.31,.07],[1,.405,.07],[-1,.39,.107]]
  }
};
const surfaceMaps=new Map();
function buildSurfaces(spec){
  const [height,width,depth]=spec.size;
  const h=6.5,w=h*width/height,r=spec.radius;
  const paint=(m,side)=>{
    const front=side==='front';
    const record=verifiedPhotos[p.n].find(a=>a.view===side||a.view==='both');
    if(!surfaceMaps.has(record.file)){
      const src=location.protocol==='file:'?embeddedSurfaces[record.file]:'assets/'+record.file;
      surfaceMaps.set(record.file,new T.TextureLoader().load(src,()=>{dirty=true}));
    }
    const [left,top,sw,sh]=spec[side];
    const {position,uv}=m.geometry.attributes;
    m.updateMatrix();
    const v=new T.Vector3();
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(m.matrix);
      // The removable back panel samples plain glass below the camera unit.
      // The complete camera image is projected only on its raised module.
      const y=.5-v.y/h;
      uv.setXY(i,left+sw*(.5+(front?-v.x:v.x)/w),1-top-sh*y);
    }
    m.material.dispose();
    m.material=new T.MeshBasicMaterial({map:surfaceMaps.get(record.file),side:T.DoubleSide});
    if(g===groups[11]){
      const limit=1-top-.238*sh;
      m.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
          'vec2 glassUV=vUv; glassUV.y=min(glassUV.y,'+limit.toFixed(6)+'); diffuseColor*=texture2D(map,glassUV);');
      };
      m.material.userData.glassLimit=limit;
      m.material.customProgramCacheKey=()=>String(limit);
    }
    m.userData.photo=true;
  };
  for(const id of [0,1,5,11]){
    g=groups[id];
    g.children.forEach(m=>{m.geometry.dispose();m.material.map?.dispose();m.material.dispose()});
    g.clear();
  }
  g=groups[0];
  paint(box(w-.035,h-.035,.026,0,0,-.224,0x101010,r),'front');
  g=groups[1];
  box(w,h,h*depth/height-.052,0,0,-.03,spec.metal,r);
  for(const [side,y,len] of spec.keys)
    box(.048,h*len,.095,side*w/2,h*(.5-y),-.03,spec.metal);
  box(.36,.026,.116,0,-h/2-.01,-.03,0x141619);
  g=groups[11];
  paint(box(w-.035,h-.035,.026,0,0,.399,spec.metal,r),'rear');
  g=groups[5];
  for(const [x,y,bw,bh,d,corner] of spec.bars)
    paint(box(w*bw,h*bh,d,w*(x-.5),h*(.5-y),.412+d/2,spec.metal,corner),'rear');
  for(const [x,y,radius] of spec.lenses){
    const a=w*(x-.5),b=h*(.5-y);
    disc(radius*w,.092,a,b,.514,spec.metal);
    paint(disc(radius*w-.01,.008,a,b,.566,0x101010),'rear');
  }
}
function hasExterior(){
  return isPro()||Object.hasOwn(surfaces,p.n);
}

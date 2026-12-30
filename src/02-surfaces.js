// Dimensions in millimetres. Crop rectangles are fractions of the source photo.
// Each raised part samples the same photograph as the glass beneath it.
const surfaces = {
  ...exteriorProfiles,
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
    const [x,y,a,b,c,d,e,f]=spec[side];
    // Convert legacy rectangles to clockwise corners. Use a homography so
    // straight lines stay straight even on oblique photographs.
    const pts=c===undefined?[x,y,x+a,y,x+a,y+b,x,y+b]:[x,y,a,b,c,d,e,f];
    const [X,Y,A,B,C,D,E,F]=pts;
    const dx=X-A+C-E,dy=Y-B+D-F;
    const det=(A-C)*(F-D)-(E-C)*(B-D);
    const u=(dx*(F-D)-dy*(E-C))/det, v=((A-C)*dy-(B-D)*dx)/det;
    const matrix=new T.Matrix3().set(A-X+u*A,E-X+v*E,X,B-Y+u*B,F-Y+v*F,Y,u,v,1);
    const {position,uv}=m.geometry.attributes;
    m.updateMatrix();
    const point=new T.Vector3();
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(m.matrix);
      uv.setXY(i,.5+(front?-point.x:point.x)/w,.5-point.y/h);
    }
    m.material.dispose();
    m.material=new T.MeshBasicMaterial({map:surfaceMaps.get(record.file),side:T.DoubleSide});
    const glass=g===groups[11];
    const limit=glass?spec.clear??.238:0;
    const [center,,span]=spec.bars[0];
    const bounds=new T.Vector2(center-span/2,center+span/2);
    m.material.onBeforeCompile=shader=>{
      shader.uniforms.cameraEdges={value:bounds};
      shader.uniforms.projectionPhoto={value:matrix};
      shader.uniforms.clearTo={value:limit};
      shader.fragmentShader='uniform vec2 cameraEdges; uniform mat3 projectionPhoto; uniform float clearTo;\n'+
        shader.fragmentShader.replace('#include <map_fragment>',`
          // Cover the detached module's footprint with adjacent glass.
          vec2 xy=vUv;
          if(xy.y<clearTo && xy.x>=cameraEdges.x && xy.x<=cameraEdges.y){
            if(cameraEdges.y<.95 && cameraEdges.x<.05) xy.x=cameraEdges.y+.015;
            else if(cameraEdges.x>.05 && cameraEdges.y<.95)
              xy.x=xy.x<(cameraEdges.x+cameraEdges.y)*.5?cameraEdges.x-.015:cameraEdges.y+.015;
            else xy.y=clearTo+.01;
          }
          vec3 samplePoint=projectionPhoto*vec3(xy,1.);
          vec2 photoUV=samplePoint.xy/samplePoint.z;
          diffuseColor*=texture2D(map,vec2(photoUV.x,1.-photoUV.y));`);
    };
    m.material.customProgramCacheKey=()=>'photoProjection';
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

import * as THREE from 'three';

const COLORS = { navy:0xffe8b8, tile:0xffd36b, tile2:0xf49a70, amber:0xffc84e, blue:0x62a9ed, coral:0xe9829b, metal:0xe7c58d, dark:0x805034 };

function labelTexture(text, color='#e9f0f6', bg='#263b55') {
  const canvas=document.createElement('canvas'); canvas.width=256; canvas.height=128;
  const c=canvas.getContext('2d'); c.fillStyle=bg; c.fillRect(0,0,256,128);
  c.fillStyle=color; c.font='bold 54px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,128,65);
  const t=new THREE.CanvasTexture(canvas); t.colorSpace=THREE.SRGBColorSpace; return t;
}

export class DockScene {
  constructor(container) {
    this.container=container; this.scene=new THREE.Scene(); this.scene.background=new THREE.Color(0xc9e9ff); this.scene.fog=new THREE.Fog(0xc9e9ff,34,78);
    this.camera=new THREE.PerspectiveCamera(40,1,.1,150); this.camera.position.set(22,22,28);
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75)); this.renderer.shadowMap.enabled=true; this.renderer.shadowMap.type=THREE.PCFSoftShadowMap; this.renderer.outputColorSpace=THREE.SRGBColorSpace; this.renderer.toneMapping=THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure=1.18; this.renderer.setClearColor(0xc9e9ff,1);
    container.appendChild(this.renderer.domElement); this.renderer.domElement.setAttribute('aria-label','可互動 3D 棋盤');
    this.clock=new THREE.Clock(); this.tokens=[]; this.particles=[]; this.fireworkParticles=[]; this.animations=[]; this.autoCamera=true; this.lowPower=false; this.mode='iso'; this.cameraPlayerIndex=0; this.focusTarget=new THREE.Vector3(0,0,0); this.cameraTarget=new THREE.Vector3(0,0,0); this.cameraTween=null; this.elapsed=0; this.disposed=false; this.maxParticles=260; this.lastResizeAt=0; this.victoryActive=false; this.victoryDanceState=null;
    this.buildLights(); this.buildEnvironment(); this.buildBoard(); this.buildPieces(); this.resizeObserver=new ResizeObserver(()=>this.resize()); this.resizeObserver.observe(container); this.resize(); this.setCamera('iso',false); this.animate();
  }
  material(color,roughness=.68,metalness=.12){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
  box(w,h,d,mat,x,y,z,group=this.scene,r=.06){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;}
  buildLights(){this.scene.add(new THREE.HemisphereLight(0xffffff,0xd7c49e,2.0));const key=new THREE.DirectionalLight(0xfff2d8,2.65);key.position.set(-13,24,13);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.camera.left=-23;key.shadow.camera.right=23;key.shadow.camera.top=23;key.shadow.camera.bottom=-23;key.shadow.bias=-.0002;key.shadow.normalBias=.025;this.scene.add(key);this.keyLight=key;const fill=new THREE.DirectionalLight(0xd8edff,.72);fill.position.set(14,10,8);this.scene.add(fill);const rim=new THREE.DirectionalLight(0xffd7a1,1.05);rim.position.set(8,11,-18);this.scene.add(rim);}
  buildEnvironment(){
    this.box(25,.5,25,this.material(0xf1d8a7,.92,.02),0,-.48,0,this.scene,.16);
    const floor=this.box(90,.2,80,this.material(0xc8e7b0,.98,0),0,-.85,0,this.scene,.04);floor.receiveShadow=true;
    // Dock lights frame the square board without covering the numbered route.
    for(let i=0;i<9;i++){const x=-9+i*2.25;for(const z of [-11.2,11.2]){this.box(.12,.72,.12,this.material(0xe4b76d,.72,.02),x,.05,z,this.scene,.04);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshStandardMaterial({color:COLORS.amber,emissive:COLORS.amber,emissiveIntensity:1.2}));lamp.position.set(x,.48,z);this.scene.add(lamp);}}
    // Low background gantry.
    this.box(22,.22,.25,this.material(0x9acb91,.9,0),0,2.8,-12,this.scene,.04);
    for(const x of [-10,-5,0,5,10])this.box(.18,2.8,.18,this.material(0xa5cf98,.9,0),x,1.35,-12,this.scene,.04);
    // Secret vault behind the top edge of the board.
    const vault=new THREE.Group();vault.position.set(0,0,-12.4);this.scene.add(vault);
    this.box(2.2,1.9,1.65,this.material(0xc78a4d,.55,.02),0,.85,0,vault,.12);
    this.box(1.7,1.35,.12,this.material(0x8b5434,.65,.02),0,.9,.9,vault,.05);
    const dial=new THREE.Mesh(new THREE.TorusGeometry(.34,.075,12,32),this.material(COLORS.amber,.3,.6));dial.position.set(0,1,.99);vault.add(dial);
    const core=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.1,20),this.material(0xe6b763,.3,.55));core.rotation.x=Math.PI/2;core.position.set(0,1,.99);vault.add(core);
    const plate=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.28),new THREE.MeshBasicMaterial({map:labelTexture('SECRET CODE','#fff1bd','#8b5434')}));plate.position.set(0,.38,.99);vault.add(plate);
  }
  buildBoard(){
    // The original HTML board is a 9x9 perimeter route with 31 numbered spaces.
    // Keep its exact route order: bottom edge -> right edge -> top edge -> left edge.
    this.box(20.8,.38,20.8,this.material(0xf4d99e,.72,.02),0,-.18,0,this.scene,.22);
    this.box(20.45,.12,20.45,this.material(0x9dc98d,.85,0),0,.06,0,this.scene,.18);
    const coords=[];
    for(let c=1;c<=9;c++)coords.push([9,c]);
    for(let r=8;r>=2;r--)coords.push([r,9]);
    for(let c=9;c>=2;c--)coords.push([1,c]);
    for(let r=2;r<=8;r++)coords.push([r,1]);
    this.tilePositions=[];this.tiles=[];
    coords.forEach(([row,col],i)=>{
      const x=(col-5)*2, z=(row-5)*2;
      this.tilePositions.push(new THREE.Vector3(x,.30,z));
      const tile=this.box(1.78,.2,1.78,this.material(i===30?0xffc84e:(i%2?COLORS.tile:COLORS.tile2),.78,0),x,.18,z,this.scene,.12);
      tile.userData.index=i;this.tiles.push(tile);
      const number=new THREE.Mesh(new THREE.PlaneGeometry(.72,.42),new THREE.MeshBasicMaterial({map:labelTexture(String(i).padStart(2,'0'),i===30?'#fff9dc':'#75452b',i===30?'#d88b35':(i%2?'#f49a70':'#ffd36b'))}));
      number.rotation.x=-Math.PI/2;number.position.set(x,.292,z-.48);this.scene.add(number);
      if(i===0||i===30){
        const post=this.box(.16,.58,.16,this.material(i===30?COLORS.amber:0x8ab3d4,.35,.4),x,.48,z-.68,this.scene,.05);
        const glow=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),new THREE.MeshStandardMaterial({color:i===30?COLORS.amber:0x8ab3d4,emissive:i===30?COLORS.amber:0x8ab3d4,emissiveIntensity:1.3}));glow.position.set(x,.82,z-.68);this.scene.add(glow);
      }
    });
    // Empty central island keeps the same open middle as the source board.
    this.box(8,.22,8,this.material(0xfff0c9,.9,0),0,.18,0,this.scene,.2);
    const centerPlate=new THREE.Mesh(new THREE.PlaneGeometry(6.8,2.1),new THREE.MeshBasicMaterial({map:labelTexture('ULTIMATE PASSWORD','#8b4d2e','#ffe4a6')}));
    centerPlate.rotation.x=-Math.PI/2;centerPlate.position.set(0,.30,0);this.scene.add(centerPlate);
    // Public guess ledger is placed beside the left side of the square track.
    const ledger=new THREE.Group();ledger.position.set(-11.8,0,0);ledger.rotation.x=-.12;this.scene.add(ledger);
    this.box(2.7,.35,2.2,this.material(0xf0c879,.72,.02),0,.15,0,ledger,.12);
    this.box(2.45,.08,1.95,this.material(0xfff1ce,.82,0),0,.36,0,ledger,.08);
    const face=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.8),new THREE.MeshBasicMaterial({map:labelTexture('GUESS LOG','#8b4d2e','#ffe4a6')}));face.rotation.x=-Math.PI/2;face.position.set(0,.415,0);ledger.add(face);
    // Amber guide lamps sit just outside the four sides of the route.
    for(let i=-4;i<=4;i+=2){for(const [x,z] of [[i*2,-9.7],[i*2,9.7],[-9.7,i*2],[9.7,i*2]]){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),new THREE.MeshStandardMaterial({color:COLORS.amber,emissive:COLORS.amber,emissiveIntensity:.8}));bulb.position.set(x,.27,z);this.scene.add(bulb);}}
  }
  tilePoint(index,playerIndex=0){
    const p=this.tilePositions[Math.max(0,Math.min(30,index))].clone();
    const radial=new THREE.Vector3(p.x,0,p.z);if(radial.lengthSq()>0)radial.normalize();
    p.addScaledVector(radial,playerIndex===0?-.28:.28);p.y=.36;return p;
  }
  makePawn(color,accent){const g=new THREE.Group();const bodyMat=this.material(color,.34,.08);const accentMat=this.material(accent,.3,.18);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,.16,24),accentMat);base.position.y=.08;base.castShadow=true;g.add(base);
    const body=new THREE.Mesh(new THREE.SphereGeometry(.25,24,18),bodyMat);body.scale.set(.88,1.25,.82);body.position.y=.39;body.castShadow=true;g.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.21,24,18),bodyMat);head.position.y=.72;head.castShadow=true;g.add(head);
    const ear1=new THREE.Mesh(new THREE.ConeGeometry(.075,.18,12),bodyMat);ear1.position.set(-.13,.91,0);ear1.rotation.z=.18;g.add(ear1);const ear2=ear1.clone();ear2.position.x=.13;ear2.rotation.z=-.18;g.add(ear2);
    const eyeMat=new THREE.MeshBasicMaterial({color:0x17243a});for(const x of [-.075,.075]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,10,8),eyeMat);eye.position.set(x,.75,.19);g.add(eye);}
    const nose=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),this.material(0xffd6c9,.4));nose.position.set(0,.68,.205);g.add(nose);
    return g;
  }
  buildPieces(){this.tokens=[this.makePawn(COLORS.blue,0xc8e4ff),this.makePawn(COLORS.coral,0xffd2c8)];this.tokens.forEach((p,i)=>{p.userData.position=0;p.position.copy(this.tilePoint(0,i));this.scene.add(p);});}
  resize(){const w=this.container.clientWidth||800,h=this.container.clientHeight||500;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);this.lastResizeAt=performance.now();this.setCamera(this.mode,true,this.cameraPlayerIndex);}
  cameraPose(mode='iso',playerIndex=null){
    const aspect=Math.max(.55,this.camera.aspect||1.6);const narrow=aspect<1.15;const fit=aspect<1?1.42:aspect<1.35?1.2:1;
    let pos,target;
    if(mode==='top'){target=new THREE.Vector3(0,0,0);pos=new THREE.Vector3(0,34*fit,.01);}
    else if(mode==='wide'){target=new THREE.Vector3(0,0,0);pos=new THREE.Vector3(25*fit,27*fit,32*fit);}
    else if(mode==='event'){const idx=playerIndex??0;const p=this.tokens[idx];target=p.position.clone().add(new THREE.Vector3(0,.52,0));const d=narrow?7.6:6.2;pos=target.clone().add(new THREE.Vector3(d*.62,d*.52,d*.82));}
    else if(mode==='victory'){target=this.tilePositions[30].clone().add(new THREE.Vector3(0,.45,0));const d=narrow?15:12;pos=target.clone().add(new THREE.Vector3(d*.68,d*.62,d*.86));}
    else{target=new THREE.Vector3(0,0,0);pos=new THREE.Vector3(22*fit,24*fit,27*fit);if(narrow)pos.z+=5;}
    return {pos,target};
  }
  setCamera(mode='iso',smooth=true,playerIndex=null){this.mode=mode;if(playerIndex!==null)this.cameraPlayerIndex=playerIndex;const {pos,target}=this.cameraPose(mode,this.cameraPlayerIndex);this.focusTarget=target.clone();
    if(!smooth){this.camera.position.copy(pos);this.cameraTarget.copy(target);this.camera.lookAt(target);this.cameraTween=null;}
    else{this.cameraTween={from:this.camera.position.clone(),to:pos,targetFrom:this.cameraTarget.clone(),targetTo:target,start:performance.now(),duration:520};}
  }
  updatePositions(players){if(this.victoryActive)return;players.forEach((p,i)=>{const token=this.tokens[i];token.visible=true;token.userData.position=p.position;token.position.copy(this.tilePoint(p.position,i));});}
  movePlayer(index,from,to,callback){
    const token=this.tokens[index]; const count=Math.max(1,to-from); const start=performance.now();
    const startPoint=this.tilePoint(from,index); const endPoint=this.tilePoint(to,index);
    const duration=Math.max(650,count*300);
    this.animations=this.animations.filter(a=>a.token!==token);
    this.animations.push({token,kind:'move',update:(now)=>{
      const t=Math.min(1,(now-start)/duration); const scaled=t*count; const step=Math.min(count-1,Math.floor(scaled));
      const local=t>=1?1:scaled-step; const a=this.tilePoint(from+step,index); const b=this.tilePoint(Math.min(to,from+step+1),index);
      const eased=local*local*(3-2*local); token.position.lerpVectors(a,b,eased);
      token.position.y=.36+Math.sin(local*Math.PI)*.34; token.rotation.z=Math.sin(local*Math.PI)*.08;
      if(t>=1){token.position.copy(endPoint);token.userData.position=to;token.rotation.z=0;callback?.();return true;} return false;
    }});
  }
  jumpCelebrate(index,callback){const token=this.tokens[index];const start=performance.now();const base=this.tilePoint(Number(token.userData.position??0),index);const duration=760;
    this.animations=this.animations.filter(a=>a.token!==token);
    this.animations.push({token,kind:'celebrate',update:(now)=>{const t=Math.min(1,(now-start)/duration);token.position.copy(base);token.position.y+=Math.sin(t*Math.PI)*1.05;token.rotation.z=Math.sin(t*Math.PI*2)*.12;if(t>=1){token.position.copy(base);token.rotation.z=0;callback?.();return true;}return false;}});
  }
  sparkle(index){const p=this.tokens[index].position;const count=this.lowPower?8:24;for(let i=0;i<count;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.045+Math.random()*.035,8,6),new THREE.MeshBasicMaterial({color:[0xffdf8a,0xffffff,0x8fd8ff,0xffa8a0][i%4]}));m.position.copy(p).add(new THREE.Vector3((Math.random()-.5)*1.4,.5+Math.random()*1.1,(Math.random()-.5)*1.2));this.scene.add(m);this.particles.push({mesh:m,velocity:new THREE.Vector3((Math.random()-.5)*.045,.045+Math.random()*.055,(Math.random()-.5)*.045),life:1.15,gravity:.0012});}}
  launchFireworks(){const bursts=this.lowPower?2:4;for(let j=0;j<bursts;j++){const origin=new THREE.Vector3(-9+Math.random()*18,3.2+Math.random()*4,-2+Math.random()*4);const count=this.lowPower?14:28;for(let i=0;i<count;i++){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.045,7,5),new THREE.MeshBasicMaterial({color:[0xffcf75,0xff8f80,0x8ec9ff,0xf6f0d2][i%4]}));mesh.position.copy(origin);this.scene.add(mesh);const a=Math.random()*Math.PI*2;const z=Math.random()*2-1;const radial=Math.sqrt(1-z*z);const speed=.045+Math.random()*.075;this.fireworkParticles.push({mesh,v:new THREE.Vector3(Math.cos(a)*radial*speed,z*speed,Math.sin(a)*radial*speed),life:1.25,gravity:.002});}}}
  launchConfetti(){const colors=[0xffcf75,0xff8f80,0x8ec9ff,0xf6f0d2,0x9bd7bd];const count=this.lowPower?24:72;for(let i=0;i<count;i++){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.11,.16),new THREE.MeshBasicMaterial({color:colors[i%colors.length],side:THREE.DoubleSide}));mesh.position.set((Math.random()-.5)*22,5+Math.random()*5,(Math.random()-.5)*10);mesh.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);this.scene.add(mesh);this.fireworkParticles.push({mesh,v:new THREE.Vector3((Math.random()-.5)*.035,-.018-Math.random()*.025,(Math.random()-.5)*.025),life:2.1,gravity:.0002,spin:(Math.random()-.5)*.12});}}
  victoryDance(winnerIndex=0){
    // Dedicated victory state is updated directly by animate(), independent of
    // the normal movement/idle animation queue. This prevents render() or a
    // completed move animation from hiding or snapping either pawn away.
    this.victoryActive=true;
    const finish=this.tilePositions[30].clone();
    this.animations=this.animations.filter(a=>!this.tokens.includes(a.token));
    this.victoryDanceState={center:finish,start:performance.now(),winnerIndex};
    this.tokens.forEach((token,i)=>{
      token.visible=true;
      token.userData.position=30;
      token.rotation.set(0,0,0);
      token.position.set(finish.x+(i===0?-.62:.62),.38,finish.z+.25);
      token.scale.setScalar(1);
    });
    this.launchFireworks();
  }

  setLowPower(on){this.lowPower=on;this.maxParticles=on?90:260;this.renderer.shadowMap.enabled=!on;if(this.keyLight)this.keyLight.shadow.mapSize.setScalar(on?512:1536);this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,on?1:1.75));this.renderer.setSize(this.container.clientWidth||800,this.container.clientHeight||500,false);}
  skipAnimations(){this.victoryActive=false;this.victoryDanceState=null;this.animations=[];this.particles.forEach(p=>this.scene.remove(p.mesh));this.fireworkParticles.forEach(p=>this.scene.remove(p.mesh));this.particles=[];this.fireworkParticles=[];this.tokens.forEach(p=>{p.visible=true;p.rotation.set(0,0,0);});}
  animate(){if(this.disposed)return;requestAnimationFrame(()=>this.animate());const now=performance.now();const delta=Math.min(.04,this.clock.getDelta());this.elapsed+=delta;
    this.animations=this.animations.filter(a=>!a.update(now));
    if(this.victoryDanceState){
      const {center,start}=this.victoryDanceState;
      const t=(now-start)/1000;
      this.tokens.forEach((token,i)=>{
        token.visible=true;
        const phase=t*7+i*Math.PI;
        token.position.set(center.x+(i===0?-.62:.62)+Math.sin(t*3.2+i)*.10,
          .38+Math.abs(Math.sin(phase))*.52,
          center.z+.25+Math.cos(t*3.2+i)*.10);
        token.rotation.y=Math.sin(t*4+i*Math.PI)*.42;
        token.rotation.z=Math.sin(phase)*.10;
      });
    }else{
      this.tokens.forEach((p,i)=>{const active=this.animations.some(a=>a.token===p);if(!active){p.visible=true;p.position.y=.36+Math.sin(this.elapsed*3.2+i*1.8)*.075;}});
    }
    if(this.cameraTween){const t=Math.min(1,(now-this.cameraTween.start)/this.cameraTween.duration);const e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;this.camera.position.lerpVectors(this.cameraTween.from,this.cameraTween.to,e);const target=this.cameraTween.targetFrom.clone().lerp(this.cameraTween.targetTo,e);this.cameraTarget.copy(target);this.camera.lookAt(target);if(t>=1)this.cameraTween=null;}
    const updateList=(list)=>{for(let i=list.length-1;i>=0;i--){const p=list[i];const velocity=p.velocity||p.v;velocity.y-=p.gravity||0;p.mesh.position.add(velocity);if(p.spin)p.mesh.rotation.z+=p.spin;p.life-=delta*(p.v?0.62:0.8);p.mesh.scale.setScalar(Math.max(.01,p.life));if(p.life<=0){this.scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();list.splice(i,1);}}};updateList(this.particles);updateList(this.fireworkParticles);
    if(this.particles.length+this.fireworkParticles.length>this.maxParticles){const overflow=this.particles.length+this.fireworkParticles.length-this.maxParticles;for(let i=0;i<overflow;i++){const list=this.particles.length?this.particles:this.fireworkParticles;const old=list.shift();if(old){this.scene.remove(old.mesh);old.mesh.geometry.dispose();old.mesh.material.dispose();}}}
    this.renderer.render(this.scene,this.camera);
  }
}

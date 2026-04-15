// SolGate — Three.js animated background
(function(){
  const canvas = document.getElementById('bg-canvas');
  if(!canvas || typeof THREE==='undefined') return;

  const W = window.innerWidth, H = window.innerHeight;
  const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(W,H);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55,W/H,0.1,100);
  camera.position.z = 6;

  // Particles
  const N = 1000;
  const pos = new Float32Array(N*3);
  const col = new Float32Array(N*3);
  const palette = [[0.6,0.27,1],[0.08,0.95,0.6],[0,0.76,1],[1,0.6,0,0.3]];
  for(let i=0;i<N;i++){
    pos[i*3]  =(Math.random()-.5)*22;
    pos[i*3+1]=(Math.random()-.5)*14;
    pos[i*3+2]=(Math.random()-.5)*10;
    const c=palette[Math.floor(Math.random()*palette.length)];
    col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2];
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mat=new THREE.PointsMaterial({size:.035,vertexColors:true,transparent:true,opacity:.85});
  scene.add(new THREE.Points(geo,mat));

  // Floating rings
  const rings=[];
  [[0.9,0xFF9945,2,0],[1.3,0x14F195,3,0.5],[1.7,0x00C2FF,4,1]].forEach(([r,c,dur,off])=>{
    const m=new THREE.Mesh(
      new THREE.TorusGeometry(r,0.009,16,100),
      new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.25})
    );
    m.position.set(2.5,-.5,0);
    m._dur=dur;m._off=off;
    scene.add(m);rings.push(m);
  });

  // Grid lines
  const lm=new THREE.LineBasicMaterial({color:0x1A1A38,transparent:true,opacity:.6});
  for(let x=-12;x<=12;x+=2.5){
    const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,-8,-3),new THREE.Vector3(x,8,-3)]);
    scene.add(new THREE.Line(g,lm));
  }
  for(let y=-8;y<=8;y+=2){
    const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-12,y,-3),new THREE.Vector3(12,y,-3)]);
    scene.add(new THREE.Line(g,lm));
  }

  let mx=0,my=0;
  window.addEventListener('mousemove',e=>{mx=(e.clientX/W-.5)*2;my=(e.clientY/H-.5)*2;});
  window.addEventListener('resize',()=>{
    const w=window.innerWidth,h=window.innerHeight;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setSize(w,h);
  });

  const clk=new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop);
    const t=clk.getElapsedTime();
    scene.children[0].rotation.y=t*.025;
    scene.children[0].rotation.x=my*.08;
    rings.forEach(r=>{
      r.rotation.z=t*(1/r._dur);
      r.rotation.x=Math.PI/2+Math.sin(t*.5+r._off)*.25;
      r.position.y=-.5+Math.sin(t*.4+r._off)*.3;
    });
    camera.position.x+=(mx*.4-camera.position.x)*.04;
    camera.position.y+=(-my*.25-camera.position.y)*.04;
    renderer.render(scene,camera);
  })();
})();

/* Real WebGL 3D background (Three.js). Loads only when WebGL works; otherwise the CSS look stays.
   Golden scales of justice, particles, floating shapes, mouse parallax. Light on phones. */
(function(){
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches){ return; }
  if(!window.THREE){ return; }
  var canvas = document.getElementById("bg3d");
  if(!canvas){ return; }
  var renderer;
  try{ renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true, alpha: true}); }
  catch(e){ return; }
  if(!renderer.getContext()){ return; }

  var mobile = Math.min(window.innerWidth, window.innerHeight) < 700 || /Mobi|Android/i.test(navigator.userAgent);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.7 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b1a36, 0.030);
  var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.4, 11);

  scene.add(new THREE.AmbientLight(0x3a4c78, 1.2));
  var key = new THREE.DirectionalLight(0xffe3a6, 1.7); key.position.set(5, 8, 6); scene.add(key);
  var rim = new THREE.PointLight(0xc9973f, 60, 50); rim.position.set(-6, -3, 5); scene.add(rim);
  var fill = new THREE.PointLight(0x6d8fd6, 40, 50); fill.position.set(6, 4, -4); scene.add(fill);

  var gold = new THREE.MeshStandardMaterial({color: 0xc9973f, metalness: 0.85, roughness: 0.28});
  var goldB = new THREE.MeshStandardMaterial({color: 0xf0cf8a, metalness: 0.9, roughness: 0.22, emissive: 0x2a1c05});

  function link(a, b, r, mat){
    var dir = new THREE.Vector3().subVectors(b, a);
    var len = dir.length();
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  }

  /* scales of justice */
  var scales = new THREE.Group();
  var base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.5, 0.35, 40), gold);
  base.position.y = -2.6; scales.add(base);
  var base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.05, 0.3, 40), gold);
  base2.position.y = -2.28; scales.add(base2);
  var col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.2, 24), gold);
  col.position.y = -0.15; scales.add(col);
  var fin = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), goldB);
  fin.position.y = 2.32; scales.add(fin);
  var finCone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 20), goldB);
  finCone.position.y = 2.72; scales.add(finCone);

  var top = new THREE.Group();
  top.position.y = 1.95;
  var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.4, 16), gold);
  beam.rotation.z = Math.PI / 2; top.add(beam);
  var hub = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), goldB);
  top.add(hub);
  [-1, 1].forEach(function(side){
    var px = 2.7 * side;
    top.add(link(new THREE.Vector3(px, 0.05, 0), new THREE.Vector3(px, -0.02, 0), 0.06, goldB));
    var hang = new THREE.Group();
    hang.position.set(px, -0.02, 0);
    for(var i = 0; i < 3; i++){
      var a = (i / 3) * Math.PI * 2 + 0.5;
      hang.add(link(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.55, -1.7, Math.sin(a) * 0.55), 0.018, goldB));
    }
    var dish = new THREE.Mesh(new THREE.SphereGeometry(0.68, 26, 14, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), gold);
    dish.position.y = -1.78; hang.add(dish);
    var lip = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 10, 36), goldB);
    lip.rotation.x = Math.PI / 2; lip.position.y = -1.72; hang.add(lip);
    top.add(hang);
  });
  scales.add(top);
  scales.position.set(0, -0.2, 0);
  if(mobile){ scales.scale.set(0.8, 0.8, 0.8); }
  scene.add(scales);

  /* golden dust particles */
  var count = mobile ? 150 : 340;
  var pos = new Float32Array(count * 3);
  for(var i = 0; i < count; i++){
    var r = 7 + Math.random() * 9, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph) * 0.6;
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 2;
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var points = new THREE.Points(pGeo, new THREE.PointsMaterial({color: 0xf0cf8a, size: 0.07, transparent: true, opacity: 0.75}));
  scene.add(points);

  /* floating wireframe shapes */
  var shapes = [];
  var geos = [new THREE.IcosahedronGeometry(0.55, 0), new THREE.OctahedronGeometry(0.6, 0), new THREE.TorusGeometry(0.45, 0.16, 8, 18)];
  var nShapes = mobile ? 5 : 8;
  for(var j = 0; j < nShapes; j++){
    var mat = new THREE.MeshStandardMaterial({color: j % 2 ? 0xc9973f : 0x2f5aa8, metalness: 0.7, roughness: 0.35, wireframe: true, transparent: true, opacity: 0.55});
    var m2 = new THREE.Mesh(geos[j % geos.length], mat);
    var ang = (j / nShapes) * Math.PI * 2;
    m2.position.set(Math.cos(ang) * (4.5 + Math.random() * 3), -3 + Math.random() * 6, -3 + Math.random() * 4);
    m2.userData = {rx: 0.002 + Math.random() * 0.004, ry: 0.003 + Math.random() * 0.004, ph: Math.random() * 6.28, y0: m2.position.y};
    shapes.push(m2); scene.add(m2);
  }

  /* interaction */
  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener("mousemove", function(e){
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  window.addEventListener("resize", function(){
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  canvas.addEventListener("webglcontextlost", function(e){
    e.preventDefault();
    document.documentElement.classList.remove("webgl-on");
  });

  document.documentElement.classList.add("webgl-on");

  var clock = new THREE.Clock();
  var running = true;
  document.addEventListener("visibilitychange", function(){
    running = !document.hidden;
    if(running){ clock.getDelta(); requestAnimationFrame(tick); }
  });
  function tick(){
    if(!running){ return; }
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;
    scales.rotation.y += dt * 0.22;
    scales.position.y = -0.2 + Math.sin(t * 0.6) * 0.16;
    top.rotation.z = Math.sin(t * 0.55) * 0.055;
    points.rotation.y += dt * 0.02;
    for(var k = 0; k < shapes.length; k++){
      var s = shapes[k];
      s.rotation.x += s.userData.rx; s.rotation.y += s.userData.ry;
      s.position.y = s.userData.y0 + Math.sin(t * 0.5 + s.userData.ph) * 0.5;
    }
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    var scroll = Math.min(window.scrollY || 0, 1500);
    camera.position.x = mx * 1.5 + Math.sin(t * 0.1) * 0.4;
    camera.position.y = 0.4 - my * 0.9 - scroll * 0.0012;
    camera.lookAt(0, 0.2, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
})();

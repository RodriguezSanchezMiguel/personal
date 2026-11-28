import * as THREE from "three";

export function crearAgujeroNegro(scene) {

  const coreGroup = new THREE.Group();

  // 1. Núcleo negro
  const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const bhGeo = new THREE.SphereGeometry(4, 64, 64);
  const esfNegra = new THREE.Mesh(bhGeo, bhMat);
  coreGroup.add(esfNegra);

  // 2. Aura (Shader)
  const auraMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uIntensity: { value: 1.0 } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
          float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 4.0);
          gl_FragColor = vec4(vec3(0.15, 0.5, 1.0) * rim * uIntensity * 5.0, 1.0);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });

  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(4.25, 64, 64),
    auraMat
  );
  coreGroup.add(aura);

  // 3. Disco de acreción
  const discoGeo = new THREE.RingGeometry(5, 10, 128);
  const discoMat = new THREE.MeshBasicMaterial({
    color: 0x4aa8ff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
  });

  const disco = new THREE.Mesh(discoGeo, discoMat);
  disco.rotation.x = Math.PI / 2;
  coreGroup.add(disco);

  // Marcar el grupo y cada una de sus mallas internas
  coreGroup.userData.esAgujeroNegro = true;
  coreGroup.traverse((obj) => {
    obj.userData.esAgujeroNegro = true;
  });

  scene.add(coreGroup);

  return {
    aura,
    auraMat,
    disco,
    coreGroup
  };
}

export function crearEstrellaNeutrones(scene) {
  const grupo = new THREE.Group();

  // Núcleo denso y brillante
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff });
  const core = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 32), coreMat);
  grupo.add(core);

  // Halo electromagnético
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x00d2ff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 32), haloMat);
  grupo.add(halo);

  grupo.userData.tipo = "estrellaNeutrones";
  scene.add(grupo);

  return { coreGroup: grupo, grupo, core, halo };
}

export function crearPulsar(scene) {
  const grupo = new THREE.Group();
  const ejeMagnetico = new THREE.Group();

  // Núcleo
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  ejeMagnetico.add(core);

  // Haces de radiación (Conos opuestos)
  const hazGeo = new THREE.ConeGeometry(2.5, 25, 32, 1, true);
  // Desplazar el vértice del cono al centro de la estrella
  hazGeo.translate(0, -12.5, 0); 

  const hazMat = new THREE.MeshBasicMaterial({
    color: 0x80d8ff,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const hazNorte = new THREE.Mesh(hazGeo, hazMat);
  const hazSur = new THREE.Mesh(hazGeo, hazMat);
  hazSur.rotation.x = Math.PI; // Apuntar en dirección opuesta

  ejeMagnetico.add(hazNorte, hazSur);

  // Inclinación del eje magnético respecto al eje de rotación
  ejeMagnetico.rotation.z = Math.PI / 5; 
  grupo.add(ejeMagnetico);

  grupo.userData.tipo = "pulsar";
  scene.add(grupo);

  return { coreGroup: grupo, grupo, ejeMagnetico };
}

export function crearCometa(scene) {
  const grupo = new THREE.Group();

  // Núcleo / Coma
  const coma = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xaefeff })
  );
  grupo.add(coma);

  // Cola de partículas
  const numParticulas = 400;
  const posiciones = new Float32Array(numParticulas * 3);

  for (let i = 0; i < numParticulas; i++) {
    const progreso = i / numParticulas;
    const dispersion = progreso * 1.8;
    posiciones[i * 3] = (Math.random() - 0.5) * dispersion;
    posiciones[i * 3 + 1] = (Math.random() - 0.5) * dispersion;
    posiciones[i * 3 + 2] = -progreso * 18; // Cola extendida hacia -Z
  }

  const colaGeo = new THREE.BufferGeometry();
  colaGeo.setAttribute("position", new THREE.BufferAttribute(posiciones, 3));

  const colaMat = new THREE.PointsMaterial({
    color: 0x4dd0e1,
    size: 0.25,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
  });

  const cola = new THREE.Points(colaGeo, colaMat);
  grupo.add(cola);

  grupo.userData.tipo = "cometa";
  scene.add(grupo);

  return { coreGroup: grupo, grupo, cola };
}

export function crearSupernova(scene) {
  const grupo = new THREE.Group();

  // Remanente central
  const remanente = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  grupo.add(remanente);

  // Onda de choque exterior
  const ondaMat = new THREE.MeshBasicMaterial({
    color: 0xff6e40,
    transparent: true,
    opacity: 0.3,
    wireframe: true,
    blending: THREE.AdditiveBlending
  });
  const ondaChoque = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 3), ondaMat);
  grupo.add(ondaChoque);

  // Nebulosa de partículas expulsadas
  const count = 1500;
  const pos = new Float32Array(count * 3);
  const colores = new Float32Array(count * 3);
  const color1 = new THREE.Color(0xff3d00);
  const color2 = new THREE.Color(0x651fff);

  for (let i = 0; i < count; i++) {
    const r = 2 + Math.random() * 7;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);

    const mezcla = color1.clone().lerp(color2, Math.random());
    colores[i * 3] = mezcla.r;
    colores[i * 3 + 1] = mezcla.g;
    colores[i * 3 + 2] = mezcla.b;
  }

  const nebGeo = new THREE.BufferGeometry();
  nebGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  nebGeo.setAttribute("color", new THREE.BufferAttribute(colores, 3));

  const nebMat = new THREE.PointsMaterial({
    size: 0.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });

  const nebulosa = new THREE.Points(nebGeo, nebMat);
  grupo.add(nebulosa);

  grupo.userData.tipo = "supernova";
  scene.add(grupo);

  return { coreGroup: grupo, grupo, ondaChoque, nebulosa, ondaMat };
}

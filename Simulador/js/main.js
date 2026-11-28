import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { informacion } from "./informacion.js";

import {
    crearSol,
    crearMercurio,
    crearVenus,
    crearTierra,
    crearMarte,
    crearJupiter,
    crearSaturno,
    crearUrano,
    crearNeptuno,
    crearPluton
} from "./planetas.js";

import {
    crearAgujeroNegro,
    crearEstrellaNeutrones,
    crearPulsar,
    crearCometa,
    crearSupernova
} from "./eventosastronomicos.js";

const btnSistema = document.getElementById("btnSistema");
const btnAgujero = document.getElementById("btnAgujero");
const btnSeleccionar = document.getElementById("btnSeleccionar");
const btnSupernova = document.getElementById("btnSupernova");
const btnPulsar = document.getElementById("btnPulsar");
const btnNeutrones = document.getElementById("btnNeutrones");
const btnCometa = document.getElementById("btnCometa");
const btnSimulacion = document.getElementById("btnSimulacion");

let modo = "sistema";
let planetaOculto = null;
let planetaEnfocado = null;
let eventoActivo = null;
let simulando = false;
let tipoEventoActivo = null;
let posicionEventoInicial = new THREE.Vector3();
let estadoSimulacion = null;
let anguloOrbita = 0;

btnSimulacion.style.display = "none";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(
    75,
    1,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

const contenedor = document.getElementById("contenedorThree");
contenedor.appendChild(renderer.domElement);
const direccionCamaraSistema = new THREE.Vector3(0, 50, 80).normalize();
let vistaEnfocada = false;

function ajustarEscena() {
    const ancho = Math.floor(contenedor.clientWidth);
    const alto = Math.floor(contenedor.clientHeight);

    if (ancho === 0 || alto === 0) return;

    camera.aspect = ancho / alto;
    camera.updateProjectionMatrix();
    renderer.setSize(ancho, alto, false);

    if (!vistaEnfocada) {
        ajustarCamaraSistema();
    }
}

function ajustarCamaraSistema() {
    const distanciaBase = Math.hypot(50, 80);
    const anchoSistema = (limiteMaximoX - limiteMinimoX + 24) * 1.1;
    const distanciaNecesaria = anchoSistema / (
        2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
    );
    const distancia = Math.max(distanciaBase, distanciaNecesaria);

    camera.position.copy(controls.target).addScaledVector(direccionCamaraSistema, distancia);
    controls.update();
}

window.addEventListener("resize", ajustarEscena);
if ("ResizeObserver" in window) {
    new ResizeObserver(ajustarEscena).observe(contenedor);
}

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Creación de planetas
const sol = crearSol(scene);
const mercurio = crearMercurio(scene);
const venus = crearVenus(scene);
const tierra = crearTierra(scene);
const marte = crearMarte(scene);
const jupiter = crearJupiter(scene);
const saturno = crearSaturno(scene);
const urano = crearUrano(scene);
const neptuno = crearNeptuno(scene);
const pluton = crearPluton(scene);

const planetas = [
    sol,
    mercurio,
    venus,
    tierra,
    marte,
    jupiter,
    saturno,
    urano,
    neptuno,
    pluton
];

// Desplazar todo el sistema hacia la izquierda
const desplazamiento = -100;
planetas.forEach(planeta => {
    planeta.position.x += desplazamiento;
    planeta.userData.posicionOriginal = planeta.position.clone();
});
const limiteMinimoX = Math.min(...planetas.map(planeta => planeta.position.x));
const limiteMaximoX = Math.max(...planetas.map(planeta => planeta.position.x));

// Creación de eventos astronómicos
const agujeroNegro = crearAgujeroNegro(scene);
agujeroNegro.coreGroup.userData.claveInfo = "AgujeroNegro";
agujeroNegro.coreGroup.traverse(obj => {
    obj.userData.claveInfo = "AgujeroNegro";
});

const estrellaNeutrones = crearEstrellaNeutrones(scene);
const pulsar = crearPulsar(scene);
const cometa = crearCometa(scene);
const supernova = crearSupernova(scene);

// Diccionario centralizado para manejar los 5 fenómenos por modo
const mapaEventos = {
    agujero: agujeroNegro,
    supernova: supernova,
    pulsar: pulsar,
    neutrones: estrellaNeutrones,
    cometa: cometa
};

// Ocultar todos los eventos al iniciar
Object.values(mapaEventos).forEach(ev => {
    ev.coreGroup.visible = false;
});

const reloj = new THREE.Clock();
let tiempoAnterior = 0;

function crearEstadoSimulacion(tipo) {
    return {
        tipo,
        tiempo: 0,
        velocidades: new Map(planetas.map(planeta => [planeta, new THREE.Vector3()])),
        planetasImpactados: new Set(),
        siguientePulso: new Map()
    };
}

function aplicarImpulsos(delta, estado) {
    const atenuacion = Math.pow(0.985, delta * 60);

    estado.velocidades.forEach((velocidad, planeta) => {
        if (!planeta.visible) return;

        planeta.position.addScaledVector(velocidad, delta);
        velocidad.multiplyScalar(atenuacion);
    });
}

function actualizarSimulacion(delta) {
    if (!eventoActivo || !estadoSimulacion) return;

    const estado = estadoSimulacion;
    const grupo = eventoActivo.coreGroup;
    const factorFotogramas = delta * 60;
    estado.tiempo += delta;

    if (estado.tipo === "agujero") {
        grupo.rotation.y += 0.05 * factorFotogramas;
        anguloOrbita += 0.05 * factorFotogramas;

        if (grupo.scale.x < 3) {
            grupo.scale.multiplyScalar(Math.pow(1.001, factorFotogramas));
        }

        planetas.forEach(planeta => {
            if (!planeta.visible) return;

            let distancia = planeta.position.distanceTo(grupo.position);
            distancia *= Math.pow(0.994, factorFotogramas);

            planeta.position.x = grupo.position.x + Math.cos(anguloOrbita + planeta.id) * distancia;
            planeta.position.z = grupo.position.z + Math.sin(anguloOrbita + planeta.id) * distancia;
            planeta.rotation.y += 0.1 * factorFotogramas;
            planeta.scale.multiplyScalar(Math.pow(0.994, factorFotogramas));

            if (distancia < 1 || planeta.scale.x < 0.05) {
                planeta.visible = false;
            }
        });

        if (!planetas.some(planeta => planeta.visible)) {
            simulando = false;
            btnSimulacion.style.display = "none";
        }
        return;
    }

    if (estado.tipo === "supernova") {
        const radioOnda = Math.min(6 + estado.tiempo * 30, 216);
        supernova.ondaChoque.scale.setScalar(radioOnda / 6);

        planetas.forEach(planeta => {
            if (!planeta.visible || estado.planetasImpactados.has(planeta)) return;

            const desdeCentro = planeta.position.clone().sub(grupo.position);
            const distancia = desdeCentro.length();
            if (distancia > radioOnda) return;

            if (distancia === 0) desdeCentro.set(0, 0, 1);
            desdeCentro.normalize();
            estado.velocidades.get(planeta).addScaledVector(
                desdeCentro,
                Math.max(12, 36 - distancia * 0.1)
            );
            estado.planetasImpactados.add(planeta);
        });

        aplicarImpulsos(delta, estado);
        return;
    }

    if (estado.tipo === "pulsar") {
        grupo.rotation.y = estado.tiempo * 2.5;
        const anguloHaz = grupo.rotation.y + Math.PI;

        planetas.forEach(planeta => {
            if (!planeta.visible) return;

            const relativa = planeta.position.clone().sub(grupo.position);
            const distancia = relativa.length();
            const anguloPlaneta = Math.atan2(relativa.z, relativa.x);
            const diferencia = Math.abs(
                Math.atan2(
                    Math.sin(2 * (anguloPlaneta - anguloHaz)),
                    Math.cos(2 * (anguloPlaneta - anguloHaz))
                ) / 2
            );
            const siguientePulso = estado.siguientePulso.get(planeta) || 0;

            if (distancia > 220 || diferencia > 0.1 || estado.tiempo < siguientePulso) return;

            const tangente = new THREE.Vector3(-relativa.z, 0, relativa.x);
            if (tangente.lengthSq() === 0) tangente.set(0, 0, 1);
            tangente.normalize();
            estado.velocidades.get(planeta).addScaledVector(tangente, 24);
            estado.siguientePulso.set(planeta, estado.tiempo + 1.5);
        });

        aplicarImpulsos(delta, estado);
        return;
    }

    if (estado.tipo === "neutrones") {
        planetas.forEach(planeta => {
            if (!planeta.visible) return;

            const relativa = planeta.position.clone().sub(grupo.position);
            const distancia = Math.hypot(relativa.x, relativa.z);
            if (distancia < 0.001) return;

            const velocidadAngular = 0.35 + 14 / (distancia + 12);
            const angulo = Math.atan2(relativa.z, relativa.x) + velocidadAngular * delta;
            const radio = distancia * (1 + 0.06 * Math.sin(estado.tiempo * 2 + planeta.id));

            planeta.position.set(
                grupo.position.x + Math.cos(angulo) * radio,
                grupo.position.y + Math.sin(estado.tiempo * 1.5 + planeta.id) * 2,
                grupo.position.z + Math.sin(angulo) * radio
            );
            planeta.rotation.y += delta * 1.5;
        });
        return;
    }

    if (estado.tipo === "cometa") {
        const direccion = posicionEventoInicial.x <= (limiteMinimoX + limiteMaximoX) / 2 ? 1 : -1;

        grupo.position.x += direccion * 50 * delta;
        grupo.position.y = posicionEventoInicial.y + Math.sin(estado.tiempo * 1.8) * 1.5;
        grupo.position.z = posicionEventoInicial.z + Math.sin(estado.tiempo * 1.2) * 2.5;
        grupo.rotation.y = direccion * Math.PI / 2;
        grupo.rotation.z = Math.sin(estado.tiempo * 2) * 0.05;

        planetas.forEach(planeta => {
            if (!planeta.visible || estado.planetasImpactados.has(planeta)) return;
            const avance = (planeta.position.x - posicionEventoInicial.x) * direccion;
            if (avance < 8) return;

            const desdeCometa = planeta.position.clone().sub(grupo.position);
            if (desdeCometa.length() > 8) return;

            if (desdeCometa.lengthSq() === 0) desdeCometa.set(0, 0, 1);
            desdeCometa.normalize();
            estado.velocidades.get(planeta).addScaledVector(desdeCometa, 22);
            estado.planetasImpactados.add(planeta);
        });

        aplicarImpulsos(delta, estado);

        if (direccion > 0 && grupo.position.x > limiteMaximoX + 25) {
            grupo.position.x = limiteMaximoX + 25;
            simulando = false;
        } else if (direccion < 0 && grupo.position.x < limiteMinimoX - 25) {
            grupo.position.x = limiteMinimoX - 25;
            simulando = false;
        }
    }
}

function animate() {
    requestAnimationFrame(animate);

    const tiempo = reloj.getElapsedTime();
    const delta = Math.min(tiempo - tiempoAnterior, 0.05);
    tiempoAnterior = tiempo;

    // Animaciones propias de cada fenómeno cuando están visibles
    if (agujeroNegro.coreGroup.visible) {
        agujeroNegro.auraMat.uniforms.uTime.value = tiempo;
        agujeroNegro.disco.rotation.z += 0.02;
    }

    if (estrellaNeutrones.coreGroup.visible) {
        estrellaNeutrones.coreGroup.rotation.y += 0.15;
    }

    if (pulsar.coreGroup.visible) {
        if (simulando && estadoSimulacion && estadoSimulacion.tipo === "pulsar") {
            pulsar.coreGroup.rotation.y = estadoSimulacion.tiempo * 2.5;
        } else {
            pulsar.coreGroup.rotation.y += 0.25;
        }
    }

    if (cometa.coreGroup.visible) {
        if (!simulando || !estadoSimulacion || estadoSimulacion.tipo !== "cometa") {
            cometa.coreGroup.rotation.z = Math.sin(tiempo * 2) * 0.05;
        }
    }

    if (supernova.coreGroup.visible) {
        if (!simulando || !estadoSimulacion || estadoSimulacion.tipo !== "supernova") {
            const pulso = 1 + Math.sin(tiempo * 1.5) * 0.12;
            supernova.ondaChoque.scale.setScalar(pulso);
        }
        supernova.nebulosa.rotation.y += 0.003;
    }

    controls.update();

    if (planetaEnfocado) {
        planetaEnfocado.rotation.y += 0.01;
    }

    if (
        modo === "seleccionar" &&
        eventoActivo &&
        eventoActivo.coreGroup.visible &&
        planetaOculto
    ) {
        eventoActivo.coreGroup.rotation.y += 0.01;
    }

    renderer.render(scene, camera);

    if (simulando && eventoActivo && eventoActivo.coreGroup.visible) {
        actualizarSimulacion(delta);
    }
}

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 8.5;

const luzSol = new THREE.PointLight(0xffffff, 5, 10000);
luzSol.position.set(0, 0, 0);
scene.add(luzSol);

const luzAmbiental = new THREE.AmbientLight(0x87CEEB, 0.3);
scene.add(luzAmbiental);

camera.position.set(0, 50, 80);
controls.target.set(0, 0, 0);
controls.minDistance = 1;
controls.maxDistance = 1000;
controls.enablePan = true;
controls.update();
ajustarEscena();

function enfocarObjetoEnCentro(objeto3D, claveInfo) {
    vistaEnfocada = true;
    simulando = false;
    estadoSimulacion = null;
    btnSimulacion.style.display = "none";
    mostrarInformacion(claveInfo);

    planetas.forEach(planeta => {
        planeta.visible = false;
    });

    Object.values(mapaEventos).forEach(ev => {
        ev.coreGroup.visible = false;
    });

    objeto3D.visible = true;
    objeto3D.position.set(0, 0, 0);

    const caja = new THREE.Box3().setFromObject(objeto3D);
    const tamaño = caja.getSize(new THREE.Vector3()).length();
    const distancia = Math.max(tamaño * 2.2, 8);

    camera.position.set(0, tamaño * 0.3, distancia);
    controls.target.set(0, 0, 0);
    controls.minDistance = distancia * 0.5;
    controls.maxDistance = distancia * 3;
    controls.enablePan = false;
    controls.update();
}

function seleccionarPlaneta(event) {
    if (modo !== "seleccionar" && !mapaEventos[modo]) return;

    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const objetos = [...planetas];
    Object.values(mapaEventos).forEach(ev => {
        if (ev.coreGroup.visible) {
            objetos.push(ev.coreGroup);
        }
    });

    const intersecciones = raycaster.intersectObjects(objetos, true);
    if (intersecciones.length === 0) return;

    let objetoImpactado = intersecciones[0].object;

    // 1. Verificar si lo impactado es parte de algún fenómeno astronómico
    let claveEventoImpactado = null;
    let temp = objetoImpactado;
    while (temp) {
        if (temp.userData.claveInfo) {
            claveEventoImpactado = temp.userData.claveInfo;
            break;
        }
        temp = temp.parent;
    }

    if (modo === "seleccionar" && claveEventoImpactado) {
        planetaEnfocado = null;
        const eventoEncontrado = Object.values(mapaEventos).find(
            ev => ev.coreGroup.userData.claveInfo === claveEventoImpactado
        );

        if (eventoEncontrado) {
            enfocarObjetoEnCentro(eventoEncontrado.coreGroup, claveEventoImpactado);
        }
        return;
    }

    // 2. Buscar a qué planeta corresponde
    let planetaSeleccionado = null;
    let actual = objetoImpactado;
    while (actual) {
        if (planetas.includes(actual)) {
            planetaSeleccionado = actual;
            break;
        }
        actual = actual.parent;
    }

    if (!planetaSeleccionado) return;

    // ===== MODO SELECCIONAR =====
    if (modo === "seleccionar") {
        if (planetaSeleccionado === planetaOculto && eventoActivo) {
            planetaEnfocado = null;
            enfocarObjetoEnCentro(
                eventoActivo.coreGroup,
                eventoActivo.coreGroup.userData.claveInfo
            );
            return;
        }

        planetaEnfocado = planetaSeleccionado;
        enfocarObjetoEnCentro(planetaEnfocado, planetaSeleccionado.name);
        return;
    }

    // ===== MODO FENÓMENO ASTRONÓMICO (Agujero, Supernova, Púlsar, Neutrones, Cometa) =====
    if (planetaOculto) {
        planetaOculto.visible = true;
        planetaOculto.scale.set(1, 1, 1);
    }

    // Ocultar cualquier otro fenómeno previo
    Object.values(mapaEventos).forEach(ev => {
        ev.coreGroup.visible = false;
        ev.coreGroup.scale.set(1, 1, 1);
        ev.coreGroup.rotation.set(0, 0, 0);
    });
    supernova.ondaChoque.scale.setScalar(1);

    // Ocultar el planeta elegido y colocar el fenómeno en su lugar
    planetaSeleccionado.visible = false;
    planetaOculto = planetaSeleccionado;

    simulando = false;
    estadoSimulacion = null;
    tipoEventoActivo = modo;
    eventoActivo = mapaEventos[modo];
    eventoActivo.coreGroup.position.copy(planetaSeleccionado.position);
    eventoActivo.coreGroup.scale.set(1, 1, 1);
    eventoActivo.coreGroup.visible = true;
    posicionEventoInicial.copy(eventoActivo.coreGroup.position);

    anguloOrbita = 0;

    btnSimulacion.style.display = "block";
}

function mostrarInformacion(nombre) {
    const datos = informacion[nombre];
    if (!datos) return;

    document.getElementById("titulo").textContent = datos.nombre;
    document.getElementById("descripcion").textContent = datos.descripcion;
    document.getElementById("diametro").textContent = "Diámetro: " + datos.diametro;
    document.getElementById("temperatura").textContent = "Temperatura: " + datos.temperatura;
    document.getElementById("edad").textContent = "Edad: " + datos.edad;
}

window.addEventListener("click", seleccionarPlaneta);

btnSistema.addEventListener("click", () => {
    modo = "sistema";
    anguloOrbita = 0;
    vistaEnfocada = false;
    simulando = false;
    estadoSimulacion = null;
    tipoEventoActivo = null;

    planetas.forEach(planeta => {
        planeta.visible = true;
        planeta.scale.set(1, 1, 1);
        if (planeta.userData.posicionOriginal) {
            planeta.position.copy(planeta.userData.posicionOriginal);
        }
    });

    planetaOculto = null;
    planetaEnfocado = null;
    eventoActivo = null;

    Object.values(mapaEventos).forEach(ev => {
        ev.coreGroup.rotation.set(0, 0, 0);
        ev.coreGroup.scale.set(1, 1, 1);
        ev.coreGroup.visible = false;
    });
    supernova.ondaChoque.scale.setScalar(1);
    supernova.nebulosa.rotation.set(0, 0, 0);

    controls.minDistance = 1;
    controls.maxDistance = 1000;
    controls.enablePan = true;

    camera.position.set(0, 50, 80);
    controls.target.set(0, 0, 0);
    controls.update();
    ajustarEscena();

    btnSimulacion.style.display = "none";
});

// Botones de modos
btnAgujero.addEventListener("click", () => { modo = "agujero"; });
btnSupernova.addEventListener("click", () => { modo = "supernova"; });
btnPulsar.addEventListener("click", () => { modo = "pulsar"; });
btnNeutrones.addEventListener("click", () => { modo = "neutrones"; });
btnCometa.addEventListener("click", () => { modo = "cometa"; });
btnSeleccionar.addEventListener("click", () => { modo = "seleccionar"; });

btnSimulacion.addEventListener("click", () => {
    if (eventoActivo && eventoActivo.coreGroup.visible) {
        eventoActivo.coreGroup.position.copy(posicionEventoInicial);
        eventoActivo.coreGroup.rotation.set(0, 0, 0);
        eventoActivo.coreGroup.scale.set(1, 1, 1);
        supernova.ondaChoque.scale.setScalar(1);
        supernova.nebulosa.rotation.set(0, 0, 0);
        estadoSimulacion = crearEstadoSimulacion(tipoEventoActivo);
        anguloOrbita = 0;
        simulando = true;
    }
});

animate();

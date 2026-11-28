import * as THREE from 'three';

const rutaTextura = nombre => new URL(`../img/${nombre}`, import.meta.url).href;

export function crearSol(scene) {

    const geometria = new THREE.SphereGeometry(
        12,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('solito.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    const sol = new THREE.Mesh(
        geometria,
        material
    );

    sol.position.set(0,0,0);

    sol.name = "Sol";

    scene.add(sol);

    return sol;
}

export function crearMercurio(scene) {

    const geometria = new THREE.SphereGeometry (
        0.8,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('mercurio.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    const mercurio = new THREE.Mesh(
        geometria,
        material
    );

    mercurio.position.set(18.96,0,0);

    mercurio.name = "Mercurio";
    
    scene.add(mercurio);

    return(mercurio);
}

export function crearVenus(scene) {

    const geometria = new THREE.SphereGeometry (
        1.35,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('venus.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    const venus = new THREE.Mesh (
        geometria,
        material
    );

    venus.position.set(22.66,0,0);

    venus.name = "Venus";

    scene.add(venus);

    return(venus);
}

export function crearTierra(scene) {

    const geometria = new THREE.SphereGeometry(
        1.44,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('tierra.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    const tierra = new THREE.Mesh(
        geometria,
        material
    );

    tierra.position.set(28.06,0,0);

    tierra.name = "Tierra";

    scene.add(tierra);

    return tierra;
}

export function crearMarte(scene) {

    const geometria = new THREE.SphereGeometry (
        1.15,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('marte.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    const marte = new THREE.Mesh (
        geometria,
        material
    );

    marte.position.set(32.71,0,0);

    marte.name = "Marte";

    scene.add(marte);

    return(marte);
}

export function crearJupiter(scene) {

    const geometria = new THREE.SphereGeometry (
        4.02,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('jupiter.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    
    const jupiter = new THREE.Mesh (
        geometria,
        material
    );

    jupiter.position.set(43.36,0,0);

    jupiter.name = "Jupiter";

    scene.add(jupiter);

    return(jupiter);
}

export function crearSaturno(scene) {

    const geometria = new THREE.SphereGeometry (
        3.696,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('saturno.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });


    const saturno = new THREE.Mesh (
        geometria,
        material
    );

    saturno.position.set(65.54,0,0);

    saturno.name = "Saturno";

    scene.add(saturno);

    return(saturno);
}

export function crearUrano(scene) {

    const geometria = new THREE.SphereGeometry (
        2.56,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('urano.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });

    const urano = new THREE.Mesh (
        geometria,
        material
    );

    urano.position.set(114.26,0,0);

    urano.name = "Urano";

    scene.add(urano);

    return(urano)
}

export function crearNeptuno(scene) {

    const geometria = new THREE.SphereGeometry (
        2.51,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('neptuno.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });


    const neptuno = new THREE.Mesh (
        geometria,
        material
    );

    neptuno.position.set(169.21,0,0);

    neptuno.name = "Neptuno";

    scene.add(neptuno);

    return(neptuno);
}

export function crearPluton(scene) {

    const geometria = new THREE.SphereGeometry (
        0.5,
        64,
        64
    );

    const loader = new THREE.TextureLoader().load(rutaTextura('pluton.jpg'));

    const material = new THREE.MeshStandardMaterial({
        map: loader
    });


    const pluton = new THREE.Mesh (
        geometria,
        material
    );

    pluton.position.set(217,0,0);

    pluton.name = "Pluton";

    scene.add(pluton);

    return(pluton);
}

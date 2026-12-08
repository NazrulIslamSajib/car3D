import * as THREE from "three";
import GUI from "lil-gui";
import {  GLTFLoader, OrbitControls } from "three/examples/jsm/Addons.js"; 
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';




/* loading */ 
/* loading manager */
const loaderEl = document.getElementById("loader");
const loaderText = document.getElementById("loader-text");
const loaderFill = document.getElementById("loader-fill");

const loadingManager = new THREE.LoadingManager();

loadingManager.onProgress = (url, loaded, total) => {
  const percent = Math.round((loaded / total) * 100);
  loaderText.textContent = `Loading... ${percent}%`;
  loaderFill.style.width = percent + "%";
};

loadingManager.onLoad = () => {
  loaderEl.classList.add("hidden");
};

loadingManager.onError = (url) => {
  console.error("Failed to load:", url);
  loaderText.textContent = "Error loading some files";
};

/* loading end*/ 
/**
 * Debug
 */ 
const axesHelper = new THREE.AxesHelper(5); 

const gui = new GUI();

const parameters = {
  body: "#ffeded", 
  glass:"#ffffff"
};



/**
 * Base
 */
// Canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();   
axesHelper.position.z=3;
///scene.add(axesHelper);

/* light */ 

const ambientLight = new THREE.AmbientLight(0xffffff, 2); 

scene.add(ambientLight);  
const directionalLight = new THREE.DirectionalLight(0xffffff,5);
scene.add(directionalLight);


/**
 * Test cube
 */ 
/*
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: "#ff0000" })
);
scene.add(cube);
*/ 

function makePivot(obj, root) {
  // wheel er world-space kendro ber koro
  const box = new THREE.Box3().setFromObject(obj);
  const center = box.getCenter(new THREE.Vector3());

  const pivot = new THREE.Group();
  root.add(pivot);
  pivot.position.copy(root.worldToLocal(center.clone()));

  // attach() world position thik rekhe obj ke pivot er child banay
  pivot.attach(obj);
  return pivot;
}

const loader = new GLTFLoader(loadingManager); 

let car = null;
let frontLeftPivot=null; 
let frontRightPivot=null;
loader.load("cartoon_car.glb",(gltf)=>{
    
      car = gltf.scene; 
      ////console.log(car); 
      scene.add(car);  
    
      //rear wheels_wheel_0   
      const flGroup = car.getObjectByName('rear_wheels');
      const frGroup = car.getObjectByName('rear_wheels'); 
      

      frontLeftPivot = makePivot(flGroup, car); 
      frontRightPivot = makePivot(frGroup, car);   
     //console.log(frontLeftPivot);  
     /// console.log(frontRightPivot);  
      
     ///frontRightPivot.rotation.x=-0.33;
      //frontRightPivot.rotation.y=0.5;
      ///frontRightPivot.rotation.z=0.17;  
     /// gui.add(frontRightPivot.rotation, "x").min(-Math.PI).max(Math.PI).step(0.01);
     /// gui.add(frontRightPivot.rotation, "y").min(-Math.PI).max(Math.PI).step(0.01);
     /// gui.add(frontRightPivot.rotation, "z").min(-Math.PI).max(Math.PI).step(0.01); 

     const frontPart = car.getObjectByName('body_car_body_0');

    gui.addColor(parameters, "body").onChange(() => {
        frontPart.material.color.set(parameters.body);
    });

     console.log(frontPart); 
     const frontGlass = car.getObjectByName("Plane008_window_0");  
     console.log(frontGlass);
    gui.addColor(parameters, "glass").onChange(() => {
         frontGlass.material.color.set(parameters.glass);
    });
      

      

})

/* enviroment loader */ 
const rgbeLoader = new RGBELoader(loadingManager);

rgbeLoader.load('/modern_evening_street_4k.hdr', (texture) => {

    texture.mapping = THREE.EquirectangularReflectionMapping;

   scene.environment = texture;

  
    scene.background = texture;

});




/**
 * Sizes
 */
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

window.addEventListener("resize", () => {
  // Update sizes
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  // Update camera
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.z =25; 
camera.position.y=15;
scene.add(camera); 

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
  canvas: canvas, 
  alpha:true
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;

controls.dampingFactor = 0.05; 





/**
 * Animate
 */
const clock = new THREE.Clock();

const tick = () => {
  const elapsedTime = clock.getElapsedTime();
  controls.update(); 
  
  
  if(car){
     
    car.position.z=elapsedTime*0.001;

  }
  

    if (frontRightPivot) {
       frontRightPivot.rotation.x = elapsedTime*20 ;
    }
 
  renderer.render(scene, camera);

  // Call tick again on the next frame
  window.requestAnimationFrame(tick);
};

tick();

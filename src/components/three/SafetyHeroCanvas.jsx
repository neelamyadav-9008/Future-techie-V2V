import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { FiShield, FiNavigation, FiHeart } from "react-icons/fi";
import { useMotionPreference } from "../../hooks/useMotionPreference.js";

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function isLowPerformanceDevice() {
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  return cores <= 2;
}

function StaticPastelFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[340px] w-full items-center justify-center sm:h-[420px]"
    >
      <div className="absolute h-64 w-64 rounded-full bg-gradient-to-br from-[#f9dce8] via-[#ede7fb] to-[#e3f1fd] opacity-80 blur-2xl sm:h-80 sm:w-80" />
      <div className="relative flex h-60 w-60 items-center justify-center rounded-full border border-[#d4b8c6]/45 bg-white/70 shadow-lg backdrop-blur-md sm:h-72 sm:w-72">
        <div className="absolute inset-4 rounded-full border border-dashed border-[#b79ced]/60" />
        <div className="absolute inset-9 rounded-full border border-[#8ec3f0]/55" />
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#f9dce8] via-[#ede7fb] to-[#e3f1fd] text-[#c8507d] shadow-md">
          <FiShield className="h-11 w-11" />
        </div>
        <span className="absolute -top-3 right-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#6a4bc4] shadow-sm border border-[#ede7fb]">
          <FiNavigation className="h-4 w-4" />
        </span>
        <span className="absolute bottom-3 -left-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#c8507d] shadow-sm border border-[#f9dce8]">
          <FiHeart className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

function SafetyHeroCanvas() {
  const containerRef = useRef(null);
  const reducedMotion = useMotionPreference();
  const [fallbackMode, setFallbackMode] = useState(
    () => !canUseWebGL() || isLowPerformanceDevice()
  );

  useEffect(() => {
    if (reducedMotion || fallbackMode) return undefined;

    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setFallbackMode(true);
      return undefined;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);

    // Soft pastel three-point lighting
    const ambientLight = new THREE.AmbientLight(0xfff5f8, 1.45);
    scene.add(ambientLight);

    const pinkLight = new THREE.DirectionalLight(0xfbcfe8, 1.65);
    pinkLight.position.set(4, 5, 4);
    scene.add(pinkLight);

    const blueLight = new THREE.DirectionalLight(0xbae6fd, 1.35);
    blueLight.position.set(-4, -2, 3);
    scene.add(blueLight);

    const peachLight = new THREE.PointLight(0xfed7aa, 1.2, 14);
    peachLight.position.set(2.2, -2.5, 3);
    scene.add(peachLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Core frosted pastel globe
    const coreGeo = new THREE.IcosahedronGeometry(1.38, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f5e6f4"),
      emissive: new THREE.Color("#f3d5e8"),
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.05,
      transmission: 0.35,
      transparent: true,
      opacity: 0.9,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Subtle wireframe geodesic shield canopy
    const wireGeo = new THREE.IcosahedronGeometry(1.58, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#b79ced"),
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // Three pastel orbital rings
    const ringConfigs = [
      { radius: 2.08, tube: 0.024, color: "#e892b2", rotX: 1.08, rotY: 0.35, opacity: 0.72 },
      { radius: 2.34, tube: 0.02, color: "#8ec3f0", rotX: -0.82, rotY: 0.65, opacity: 0.65 },
      { radius: 2.55, tube: 0.018, color: "#b79ced", rotX: 0.45, rotY: -0.95, opacity: 0.55 },
    ];

    const rings = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 96);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(cfg.color),
        emissive: new THREE.Color(cfg.color),
        emissiveIntensity: 0.22,
        roughness: 0.35,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.rotX;
      mesh.rotation.y = cfg.rotY;

      // Small glowing beacon node attached to each ring
      const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(cfg.color),
        emissiveIntensity: 0.75,
        roughness: 0.2,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(cfg.radius, 0, 0);
      mesh.add(node);

      rootGroup.add(mesh);
      return mesh;
    });

    // Floating translucent geometric accents
    const floatingShapes = [];
    const accentSpecs = [
      { pos: [-2.4, 1.3, -0.4], color: "#f9dce8", scale: 0.22 },
      { pos: [2.5, -1.1, 0.3], color: "#e3f1fd", scale: 0.25 },
      { pos: [2.1, 1.5, -0.7], color: "#fdece2", scale: 0.19 },
      { pos: [-2.1, -1.35, 0.5], color: "#ede7fb", scale: 0.2 },
    ];

    const octGeo = new THREE.OctahedronGeometry(1, 0);
    accentSpecs.forEach((spec, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.color),
        emissive: new THREE.Color(spec.color),
        emissiveIntensity: 0.3,
        roughness: 0.25,
        transparent: true,
        opacity: 0.88,
      });
      const mesh = new THREE.Mesh(octGeo, mat);
      mesh.position.set(...spec.pos);
      mesh.scale.setScalar(spec.scale);
      mesh.userData = { baseY: spec.pos[1], offset: idx * 1.4 };
      scene.add(mesh);
      floatingShapes.push(mesh);
    });

    // Soft starlight particles
    const particleCount = 72;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 7.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color("#d8b4e2"),
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Smooth pointer parallax
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetPointer.x = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointer.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || 420;
      const nextH = container.clientHeight || 420;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleContextLost = (event) => {
      event.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      rootGroup.rotation.y = t * 0.16 + currentPointer.x * 0.35;
      rootGroup.rotation.x = Math.sin(t * 0.25) * 0.08 - currentPointer.y * 0.22;

      coreMesh.rotation.y = -t * 0.12;
      wireMesh.rotation.y = t * 0.1;
      wireMesh.rotation.z = t * 0.05;

      rings[0].rotation.z = t * 0.22;
      rings[1].rotation.z = -t * 0.18;
      rings[2].rotation.z = t * 0.14;

      floatingShapes.forEach((shape) => {
        const { baseY, offset } = shape.userData;
        shape.position.y = baseY + Math.sin(t * 0.9 + offset) * 0.16;
        shape.rotation.x = t * 0.35 + offset;
        shape.rotation.y = t * 0.28 + offset;
      });

      particles.rotation.y = t * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      octGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      rings.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
        r.children.forEach((c) => {
          c.geometry.dispose();
          c.material.dispose();
        });
      });
      floatingShapes.forEach((s) => s.material.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, fallbackMode]);

  if (reducedMotion || fallbackMode) {
    return <StaticPastelFallback />;
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D protective shield visualization"
      role="img"
      className="relative h-[340px] w-full select-none sm:h-[430px]"
    />
  );
}

export default SafetyHeroCanvas;

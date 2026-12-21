import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useMotionPreference } from "../../hooks/useMotionPreference.js";

function supportsWebGL() {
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

function AmbientPastelCanvas() {
  const hostRef = useRef(null);
  const reducedMotion = useMotionPreference();
  const [disabled, setDisabled] = useState(() => {
    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
    return !supportsWebGL() || cores <= 2;
  });

  useEffect(() => {
    if (reducedMotion || disabled) return undefined;

    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setDisabled(true);
      return undefined;
    }

    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.z = 10;

    const ambient = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambient);

    const orbs = [];
    const orbSpecs = [
      { pos: [-4.2, 2.4, -2.5], r: 1.05, color: "#f9dce8" },
      { pos: [4.5, 1.6, -3.2], r: 1.25, color: "#e3f1fd" },
      { pos: [3.2, -2.6, -2.8], r: 0.95, color: "#ede7fb" },
      { pos: [-3.4, -2.4, -3.5], r: 1.15, color: "#fdece2" },
    ];

    const sphereGeo = new THREE.SphereGeometry(1, 20, 20);
    orbSpecs.forEach((spec, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(spec.color),
        transparent: true,
        opacity: 0.32,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(...spec.pos);
      mesh.scale.setScalar(spec.r);
      mesh.userData = { baseX: spec.pos[0], baseY: spec.pos[1], phase: idx * 1.5 };
      scene.add(mesh);
      orbs.push(mesh);
    });

    const count = 42;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: new THREE.Color("#c89ec9"),
      size: 0.055,
      transparent: true,
      opacity: 0.38,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    let scrollOffset = 0;
    const onScroll = () => {
      scrollOffset = (window.scrollY || 0) * 0.0008;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });

    const onContextLost = (e) => {
      e.preventDefault();
      setDisabled(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      orbs.forEach((orb) => {
        const { baseX, baseY, phase } = orb.userData;
        orb.position.x = baseX + Math.sin(t * 0.22 + phase) * 0.35;
        orb.position.y = baseY + Math.cos(t * 0.18 + phase) * 0.28 + scrollOffset * 0.4;
      });

      dust.rotation.y = t * 0.015;
      dust.position.y = scrollOffset * 0.25;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

      sphereGeo.dispose();
      orbs.forEach((o) => o.material.dispose());
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, disabled]);

  if (reducedMotion || disabled) return null;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-85"
    />
  );
}

export default AmbientPastelCanvas;

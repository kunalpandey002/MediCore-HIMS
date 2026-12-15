
import { useEffect, useRef } from "react";
import * as THREE from "three";
import "../../styles/medical-background.css";

export default function MedicalBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer;
    let animationId = null;
    let scene;
    let camera;
    let network;
    let particles;
    let resizeHandler;
    let pointerHandler;
    let visibilityHandler;
    let clock;
    let isDisposed = false;

    try {
      const isMobile = window.innerWidth < 700;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 18);

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: "default"
      });

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      network = new THREE.Group();
      scene.add(network);

      // Floating particle network
      const count = isMobile ? 75 : 125;
      const positions = [];
      const originalPositions = [];
      const linePositions = [];
      const points = [];

      for (let i = 0; i < count; i++) {
        const point = new THREE.Vector3(
          (Math.random() - 0.5) * 21,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 10
        );

        points.push(point);

        positions.push(point.x, point.y, point.z);
        originalPositions.push(point.x, point.y, point.z);
      }

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          if (points[i].distanceTo(points[j]) < 3.3) {
            linePositions.push(
              points[i].x, points[i].y, points[i].z,
              points[j].x, points[j].y, points[j].z
            );
          }
        }
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
      );

      const particleMaterial = new THREE.PointsMaterial({
        color: 0x9bbcff,
        size: 0.09,
        transparent: true,
        opacity: 0.85,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      particles = new THREE.Points(particleGeometry, particleMaterial);
      network.add(particles);

      const lineGeometry = new THREE.BufferGeometry();
      lineGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(linePositions, 3)
      );

      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x668cff,
        transparent: true,
        opacity: 0.19,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      network.add(new THREE.LineSegments(lineGeometry, lineMaterial));

      // Main medical holographic core
      const orb = new THREE.Group();
      network.add(orb);

      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(3.1, 2),
        new THREE.MeshBasicMaterial({
          color: 0x728cff,
          wireframe: true,
          transparent: true,
          opacity: 0.19
        })
      );
      orb.add(core);

      const innerCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.45, 1),
        new THREE.MeshBasicMaterial({
          color: 0x24d9d0,
          wireframe: true,
          transparent: true,
          opacity: 0.09
        })
      );
      orb.add(innerCore);

      // Orbital rings
      const ringOne = new THREE.Mesh(
        new THREE.TorusGeometry(4.15, 0.016, 8, 120),
        new THREE.MeshBasicMaterial({
          color: 0x38d9df,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending
        })
      );

      ringOne.rotation.set(1.05, 0.45, 0);
      orb.add(ringOne);

      const ringTwo = new THREE.Mesh(
        new THREE.TorusGeometry(4.65, 0.009, 8, 120),
        new THREE.MeshBasicMaterial({
          color: 0x718cff,
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending
        })
      );

      ringTwo.rotation.set(0.45, 1.2, 0.65);
      orb.add(ringTwo);

      const ringThree = new THREE.Mesh(
        new THREE.TorusGeometry(3.55, 0.008, 8, 100),
        new THREE.MeshBasicMaterial({
          color: 0x25bfcf,
          transparent: true,
          opacity: 0.15
        })
      );

      ringThree.rotation.set(1.4, 0.2, 0.9);
      orb.add(ringThree);

      // Soft central glow
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 32, 32),
        new THREE.MeshBasicMaterial({
          color: 0x203d9a,
          transparent: true,
          opacity: 0.055,
          depthWrite: false
        })
      );
      orb.add(glow);

      let mouseX = 0;
      let mouseY = 0;
      let currentX = 0;
      let currentY = 0;

      const onPointerMove = (event) => {
        mouseX = (event.clientX / window.innerWidth - 0.5) * 0.48;
        mouseY = (event.clientY / window.innerHeight - 0.5) * 0.3;
      };

      const onResize = () => {
        if (!renderer || !camera) return;

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, 1.5)
        );
        renderer.setSize(window.innerWidth, window.innerHeight);
      };

      resizeHandler = onResize;
      pointerHandler = onPointerMove;

      window.addEventListener("resize", resizeHandler);

      if (!reducedMotion) {
        window.addEventListener("pointermove", pointerHandler);
      }

      clock = new THREE.Clock();

      const renderFrame = () => {
        if (isDisposed || !renderer) return;

        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        // Frame-rate independent smooth mouse movement
        const smoothness = 1 - Math.exp(-3.2 * delta);

        currentX += (mouseX - currentX) * smoothness;
        currentY += (mouseY - currentY) * smoothness;

        if (!reducedMotion) {
          network.rotation.y =
            Math.sin(elapsed * 0.11) * 0.07 + currentX +
            elapsed * 0.018;

          network.rotation.x =
            Math.sin(elapsed * 0.09) * 0.045 + currentY;

          orb.rotation.y = elapsed * 0.065;
          orb.rotation.x = Math.sin(elapsed * 0.16) * 0.055;

          ringOne.rotation.z = elapsed * 0.045;
          ringTwo.rotation.x = 0.45 + elapsed * 0.025;
          ringThree.rotation.y = 0.2 + elapsed * 0.035;

          const pulse = 1 + Math.sin(elapsed * 0.85) * 0.018;
          orb.scale.setScalar(pulse);

          // Gentle floating particle movement
          const positionAttribute = particleGeometry.attributes.position;
          const array = positionAttribute.array;

          for (let i = 0; i < count; i++) {
            const index = i * 3;

            array[index] =
              originalPositions[index] +
              Math.sin(elapsed * 0.32 + i * 0.7) * 0.075;

            array[index + 1] =
              originalPositions[index + 1] +
              Math.cos(elapsed * 0.28 + i * 0.55) * 0.09;

            array[index + 2] =
              originalPositions[index + 2] +
              Math.sin(elapsed * 0.22 + i) * 0.045;
          }

          positionAttribute.needsUpdate = true;
        }

        renderer.render(scene, camera);
      };

      const animate = () => {
        if (isDisposed || document.hidden) return;

        renderFrame();
        animationId = requestAnimationFrame(animate);
      };

      visibilityHandler = () => {
        if (document.hidden) {
          cancelAnimationFrame(animationId);
          animationId = null;
          clock.stop();
        } else {
          clock.start();

          if (!isDisposed && animationId === null) {
            animate();
          }
        }
      };

      document.addEventListener("visibilitychange", visibilityHandler);

      if (reducedMotion) {
        renderFrame();
      } else if (!document.hidden) {
        animate();
      }
    } catch (error) {
      canvas.classList.add("webgl-failed");
      console.warn("3D background unavailable:", error);
    }

    return () => {
      isDisposed = true;

      if (animationId !== null) {
        cancelAnimationFrame(animationId);
      }

      window.removeEventListener("resize", resizeHandler);
      window.removeEventListener("pointermove", pointerHandler);
      document.removeEventListener("visibilitychange", visibilityHandler);

      if (scene) {
        scene.traverse((object) => {
          object.geometry?.dispose();

          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material?.dispose();
          }
        });
      }

      renderer?.dispose();
    };
  }, []);

  return (
    <div className="medical-background" aria-hidden="true">
      <div className="background-glow glow-one" />
      <div className="background-glow glow-two" />
      <div className="background-glow glow-three" />
      <div className="background-vignette" />
      <canvas ref={canvasRef} className="medical-canvas" />
      <div className="background-grid" />
      <div className="background-noise" />
    </div>
  );
}

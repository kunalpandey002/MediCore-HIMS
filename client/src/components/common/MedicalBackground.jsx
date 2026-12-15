
import { useEffect, useRef } from "react";
import * as THREE from "three";
import "../../styles/medical-background.css";

export default function MedicalBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer;
    let animationId;
    let scene;
    let camera;
    let network;
    let particles;
    let resizeHandler;
    let pointerHandler;

    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.z = 18;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
      });

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);

      network = new THREE.Group();
      scene.add(network);

      const count = window.innerWidth < 700 ? 65 : 115;
      const positions = [];
      const linePositions = [];
      const points = [];

      for (let i = 0; i < count; i++) {
        const point = new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 9
        );

        points.push(point);
        positions.push(point.x, point.y, point.z);
      }

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          if (points[i].distanceTo(points[j]) < 3.2) {
            linePositions.push(
              points[i].x, points[i].y, points[i].z,
              points[j].x, points[j].y, points[j].z
            );
          }
        }
      }

      const pointGeometry = new THREE.BufferGeometry();
      pointGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
      );

      const pointMaterial = new THREE.PointsMaterial({
        color: 0x80a5ff,
        size: 0.075,
        transparent: true,
        opacity: 0.85,
        sizeAttenuation: true
      });

      particles = new THREE.Points(pointGeometry, pointMaterial);
      network.add(particles);

      const lineGeometry = new THREE.BufferGeometry();
      lineGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(linePositions, 3)
      );

      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x647bff,
        transparent: true,
        opacity: 0.22
      });

      const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
      network.add(lines);

      const orbGeometry = new THREE.IcosahedronGeometry(3.2, 2);
      const orbMaterial = new THREE.MeshBasicMaterial({
        color: 0x6378ff,
        wireframe: true,
        transparent: true,
        opacity: 0.12
      });

      const orb = new THREE.Mesh(orbGeometry, orbMaterial);
      network.add(orb);

      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x29d9d0,
        wireframe: true,
        transparent: true,
        opacity: 0.15
      });

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.1, 0.012, 8, 100),
        ringMaterial
      );
      ring.rotation.x = 1.05;
      ring.rotation.y = 0.45;
      network.add(ring);

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      let mouseX = 0;
      let mouseY = 0;
      let currentX = 0;
      let currentY = 0;

      pointerHandler = (event) => {
        mouseX = (event.clientX / window.innerWidth - 0.5) * 0.6;
        mouseY = (event.clientY / window.innerHeight - 0.5) * 0.4;
      };

      resizeHandler = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      };

      window.addEventListener("pointermove", pointerHandler);
      window.addEventListener("resize", resizeHandler);

      const clock = new THREE.Clock();

      const animate = () => {
        animationId = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        if (!reducedMotion) {
          currentX += (mouseX - currentX) * 0.025;
          currentY += (mouseY - currentY) * 0.025;

          network.rotation.y = elapsed * 0.035 + currentX;
          network.rotation.x = Math.sin(elapsed * 0.12) * 0.08 + currentY;
          orb.rotation.y = elapsed * 0.08;
          ring.rotation.z = elapsed * 0.045;
          particles.rotation.y = elapsed * 0.018;
        }

        renderer.render(scene, camera);
      };

      animate();
    } catch (error) {
      canvas.classList.add("webgl-failed");
      console.warn("3D background unavailable:", error);
    }

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeHandler);
      window.removeEventListener("pointermove", pointerHandler);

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
      <canvas ref={canvasRef} className="medical-canvas" />
      <div className="background-grid" />
    </div>
  );
}

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Eye, RotateCcw, Map as MapIcon, Compass, Ruler, AlertTriangle } from 'lucide-react';
import { CinemaHall, SeatConfig } from '../types/cinema';
import { generateSeatsForHall } from '../data/hallsData';
import { useApp } from '../context/AppContext';

interface Cinema3DViewProps {
  hall: CinemaHall;
  movieTitle: string;
  occupiedSeats: string[];
  selectedSeats: SeatConfig[];
  focusedSeatId: string | null;
  onFocusSeat: (seatId: string) => void;
  onToggleSeat: (seat: SeatConfig) => void;
  onReturnTo2D?: () => void;
}

interface SeatWorldPos {
  seat: SeatConfig;
  position: THREE.Vector3;
  eyePosition: THREE.Vector3;
}

export const Cinema3DView: React.FC<Cinema3DViewProps> = ({
  hall,
  movieTitle,
  occupiedSeats,
  selectedSeats,
  focusedSeatId,
  onFocusSeat,
  onToggleSeat,
  onReturnTo2D,
}) => {
  const { t } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [viewMode, setViewMode] = useState<'overview' | 'seat'>('overview');

  const seats = useMemo(() => generateSeatsForHall(hall), [hall]);
  const occupiedSet = useMemo(() => new Set(occupiedSeats), [occupiedSeats]);
  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

  // Refs for mutable Three.js state without re-creating scene
  const seatMeshesRef = useRef<Map<string, { cushion: THREE.Mesh; back: THREE.Mesh; marker: THREE.Mesh }>>(new Map());
  const seatWorldPosRef = useRef<Map<string, SeatWorldPos>>(new Map());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const tweenRef = useRef<{
    active: boolean;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    progress: number;
  } | null>(null);

  const onToggleSeatRef = useRef(onToggleSeat);
  onToggleSeatRef.current = onToggleSeat;
  const occupiedSetRef = useRef(occupiedSet);
  occupiedSetRef.current = occupiedSet;

  // Screen center coordinates
  const screenZ = -4.2;
  const screenCenterY = hall.screenHeightMeters * 0.5 + 1.1;

  const animateCameraTo = useCallback((endPos: THREE.Vector3, endTarget: THREE.Vector3) => {
    if (!cameraRef.current || !controlsRef.current) return;
    tweenRef.current = {
      active: true,
      startPos: cameraRef.current.position.clone(),
      endPos: endPos.clone(),
      startTarget: controlsRef.current.target.clone(),
      endTarget: endTarget.clone(),
      progress: 0,
    };
  }, []);

  const handleViewFromSeat = useCallback(
    (seatId?: string) => {
      const targetId = seatId || focusedSeatId || selectedSeats[0]?.id || seats[Math.floor(seats.length / 2)]?.id;
      if (!targetId) return;
      const info = seatWorldPosRef.current.get(targetId);
      if (!info) return;
      onFocusSeat(targetId);
      setViewMode('seat');
      animateCameraTo(info.eyePosition, new THREE.Vector3(0, screenCenterY, screenZ));
    },
    [focusedSeatId, selectedSeats, seats, onFocusSeat, animateCameraTo, screenCenterY, screenZ]
  );

  const handleResetCamera = useCallback(() => {
    setViewMode('overview');
    const overviewPos = new THREE.Vector3(0, 5.2, hall.rows * hall.rowSpacingMeters + 1.8);
    const overviewTarget = new THREE.Vector3(0, 2.0, -2.0);
    animateCameraTo(overviewPos, overviewTarget);
  }, [hall.rows, hall.rowSpacingMeters, animateCameraTo]);

  // Build Three.js scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // WebGL check
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0a0d');
    scene.fog = new THREE.FogExp2('#0c0a0d', 0.025);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 100);
    const initialCamPos = new THREE.Vector3(0, 5.2, hall.rows * hall.rowSpacingMeters + 1.8);
    camera.position.copy(initialCamPos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minDistance = 1.5;
    controls.maxDistance = 28;
    controls.target.set(0, 2.0, -2.0);
    controlsRef.current = controls;

    // Lighting
    const ambient = new THREE.AmbientLight('#f5f0eb', 0.55);
    scene.add(ambient);

    const screenGlow = new THREE.PointLight('#d8c4a8', 2.4, 24, 1.5);
    screenGlow.position.set(0, screenCenterY, screenZ + 1.5);
    scene.add(screenGlow);

    const ceilingLight = new THREE.DirectionalLight('#f5e6d8', 0.65);
    ceilingLight.position.set(0, 10, 4);
    ceilingLight.castShadow = true;
    scene.add(ceilingLight);

    // Auditorium dimensions
    const hallWidth = Math.max(14, hall.seatsPerRow * 0.85 + 4);
    const hallDepth = hall.rows * hall.rowSpacingMeters + 11;

    // Main stage floor
    const stageMat = new THREE.MeshStandardMaterial({ color: '#141115', roughness: 0.9 });
    const stageFloor = new THREE.Mesh(new THREE.PlaneGeometry(hallWidth, 8), stageMat);
    stageFloor.rotation.x = -Math.PI / 2;
    stageFloor.position.set(0, 0, -2);
    stageFloor.receiveShadow = true;
    scene.add(stageFloor);

    // Curved Cinema Screen with animated CanvasTexture
    const projCanvas = document.createElement('canvas');
    projCanvas.width = 512;
    projCanvas.height = 256;
    const ctx = projCanvas.getContext('2d');
    const screenTex = new THREE.CanvasTexture(projCanvas);

    const screenGeo = new THREE.PlaneGeometry(hall.screenWidthMeters, hall.screenHeightMeters, 24, 1);
    // Curve the plane slightly toward the audience
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const normX = x / (hall.screenWidthMeters / 2);
      posAttr.setZ(i, normX * normX * 0.55);
    }
    screenGeo.computeVertexNormals();

    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, screenCenterY, screenZ);
    scene.add(screenMesh);

    // Screen frame
    const frameMat = new THREE.MeshStandardMaterial({ color: '#09080a', roughness: 0.8 });
    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(hall.screenWidthMeters + 0.5, hall.screenHeightMeters + 0.5, 0.15),
      frameMat
    );
    frameMesh.position.set(0, screenCenterY, screenZ - 0.15);
    scene.add(frameMesh);

    // Side Walls with acoustic panels & warm sconces
    const wallMat = new THREE.MeshStandardMaterial({ color: '#1b151a', roughness: 0.85 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, hallDepth), wallMat);
    leftWall.position.set(-hallWidth / 2, 4.5, hallDepth / 2 - 5);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, hallDepth), wallMat);
    rightWall.position.set(hallWidth / 2, 4.5, hallDepth / 2 - 5);
    scene.add(rightWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(hallWidth, 9, 0.4), wallMat);
    backWall.position.set(0, 4.5, hallDepth - 5);
    scene.add(backWall);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, hallDepth),
      new THREE.MeshStandardMaterial({ color: '#0e0c0f', roughness: 0.95 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 8.8, hallDepth / 2 - 5);
    scene.add(ceiling);

    // Architectural wall sconces
    const sconceMat = new THREE.MeshBasicMaterial({ color: '#C5A16A' });
    for (let z = 0; z < hallDepth - 6; z += 3.2) {
      [-hallWidth / 2 + 0.25, hallWidth / 2 - 0.25].forEach((x) => {
        const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.18), sconceMat);
        sconce.position.set(x, 3.6, z);
        scene.add(sconce);
      });
    }

    // Tiered rows & seats
    seatMeshesRef.current.clear();
    seatWorldPosRef.current.clear();

    const tierMat = new THREE.MeshStandardMaterial({ color: '#1e171c', roughness: 0.92 });
    const ledMat = new THREE.MeshBasicMaterial({ color: '#C5A16A' });
    const armMat = new THREE.MeshStandardMaterial({ color: '#181418', roughness: 0.6 });

    const seatSpacingX = 0.72;
    const aisleGap = 1.05;
    const halfSeats = Math.floor(hall.seatsPerRow / 2);

    for (let r = 0; r < hall.rows; r++) {
      const tierY = r * hall.tierRiseMeters;
      const tierZ = 1.5 + r * hall.rowSpacingMeters;

      const tierMesh = new THREE.Mesh(
        new THREE.BoxGeometry(hallWidth - 0.4, tierY + 0.2, hall.rowSpacingMeters),
        tierMat
      );
      tierMesh.position.set(0, (tierY - 0.2) / 2, tierZ);
      tierMesh.receiveShadow = true;
      scene.add(tierMesh);

      // Subtle aisle step LED strip
      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.025, 0.06), ledMat);
      ledStrip.position.set(0, tierY + 0.02, tierZ - hall.rowSpacingMeters / 2 + 0.06);
      scene.add(ledStrip);
    }

    const clickableMeshes: THREE.Mesh[] = [];

    seats.forEach((seat) => {
      const r = seat.rowIndex;
      const tierY = r * hall.tierRiseMeters;
      const seatZ = 1.5 + r * hall.rowSpacingMeters;

      // Center seats symmetrically around 0 with center aisle
      const totalWidth = (hall.seatsPerRow - 1) * seatSpacingX + aisleGap;
      let xOffset = (seat.number - 1) * seatSpacingX;
      if (seat.number > halfSeats) xOffset += aisleGap;
      const seatX = xOffset - totalWidth / 2;

      const seatGroup = new THREE.Group();
      seatGroup.position.set(seatX, tierY, seatZ);

      const cushionMat = new THREE.MeshStandardMaterial({
        color: '#2e1b22',
        roughness: 0.75,
      });
      const backMat = new THREE.MeshStandardMaterial({
        color: '#2e1b22',
        roughness: 0.75,
      });

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.5), cushionMat);
      cushion.position.set(0, 0.42, 0);
      cushion.castShadow = true;
      cushion.userData = { seat };
      seatGroup.add(cushion);

      const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.12), backMat);
      back.position.set(0, 0.74, 0.21);
      back.rotation.x = 0.08;
      back.castShadow = true;
      back.userData = { seat };
      seatGroup.add(back);

      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.46), armMat);
      leftArm.position.set(-0.27, 0.54, 0.02);
      seatGroup.add(leftArm);

      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.46), armMat);
      rightArm.position.set(0.27, 0.54, 0.02);
      seatGroup.add(rightArm);

      // Gold VIP trim or selection halo above headrest
      const marker = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.05, 0.08),
        new THREE.MeshBasicMaterial({ color: '#C5A16A' })
      );
      marker.position.set(0, 1.12, 0.24);
      marker.visible = seat.category === 'vip';
      seatGroup.add(marker);

      scene.add(seatGroup);
      clickableMeshes.push(cushion, back);
      seatMeshesRef.current.set(seat.id, { cushion, back, marker });

      seatWorldPosRef.current.set(seat.id, {
        seat,
        position: new THREE.Vector3(seatX, tierY, seatZ),
        eyePosition: new THREE.Vector3(seatX, tierY + 1.18, seatZ - 0.05),
      });
    });

    // Raycasting for clicking seats in 3D
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Dragged camera, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const seat = hits[0].object.userData.seat as SeatConfig | undefined;
        if (seat && !occupiedSetRef.current.has(seat.id)) {
          onToggleSeatRef.current(seat);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Resize handler (handles window resize AND hidden -> visible tab transitions)
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    let time = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      time += 0.016;

      // Update animated cinema screen projection
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 512, 256);
        const shift = Math.sin(time * 0.6) * 0.15;
        grad.addColorStop(0, '#180c12');
        grad.addColorStop(0.5 + shift, '#641E32');
        grad.addColorStop(1, '#1a151c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);

        // Subtle horizon glow
        const rad = ctx.createRadialGradient(256, 128, 10, 256, 128, 220);
        rad.addColorStop(0, 'rgba(197, 161, 106, 0.35)');
        rad.addColorStop(1, 'rgba(17, 16, 19, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = 'rgba(245, 240, 235, 0.9)';
        ctx.font = '600 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(movieTitle.toUpperCase(), 256, 124);

        ctx.fillStyle = 'rgba(197, 161, 106, 0.85)';
        ctx.font = '500 11px sans-serif';
        ctx.fillText(`BROADWAY CINEMA · ${hall.name.toUpperCase()}`, 256, 150);

        screenTex.needsUpdate = true;
      }

      // Smooth cubic camera tweening
      if (tweenRef.current?.active) {
        const tw = tweenRef.current;
        tw.progress = Math.min(1, tw.progress + 0.032);
        const ease = 1 - Math.pow(1 - tw.progress, 3);
        camera.position.lerpVectors(tw.startPos, tw.endPos, ease);
        controls.target.lerpVectors(tw.startTarget, tw.endTarget, ease);
        if (tw.progress >= 1) {
          tw.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, [hall, movieTitle, seats, screenCenterY, screenZ]);

  // Synchronize seat colors whenever selection/occupied/focused changes
  useEffect(() => {
    seatMeshesRef.current.forEach((meshes, seatId) => {
      const isOccupied = occupiedSet.has(seatId);
      const isSelected = selectedIds.has(seatId);
      const isFocused = focusedSeatId === seatId;
      const seat = seatWorldPosRef.current.get(seatId)?.seat;

      const cushionMat = meshes.cushion.material as THREE.MeshStandardMaterial;
      const backMat = meshes.back.material as THREE.MeshStandardMaterial;

      if (isOccupied) {
        cushionMat.color.set('#28262b');
        backMat.color.set('#28262b');
        cushionMat.emissive.set('#000000');
        meshes.marker.visible = false;
      } else if (isSelected) {
        cushionMat.color.set('#8B2240');
        backMat.color.set('#8B2240');
        cushionMat.emissive.set('#3D101F');
        meshes.marker.visible = true;
      } else if (seat?.category === 'vip') {
        cushionMat.color.set('#3d2c20');
        backMat.color.set('#3d2c20');
        cushionMat.emissive.set('#000000');
        meshes.marker.visible = true;
      } else {
        cushionMat.color.set('#2e1b22');
        backMat.color.set('#2e1b22');
        cushionMat.emissive.set('#000000');
        meshes.marker.visible = isFocused;
      }
    });
  }, [occupiedSet, selectedIds, focusedSeatId]);

  // Calculate viewing metrics for the active/focused seat
  const activeSeatId = focusedSeatId || selectedSeats[0]?.id || null;
  const activeMetrics = useMemo(() => {
    if (!activeSeatId) return null;
    const info = seatWorldPosRef.current.get(activeSeatId);
    const seatObj = seats.find((s) => s.id === activeSeatId);
    if (!seatObj) return null;

    const r = seatObj.rowIndex;
    const seatZ = 1.5 + r * hall.rowSpacingMeters;
    const dz = seatZ - screenZ;
    const dy = screenCenterY - (r * hall.tierRiseMeters + 1.18);
    const distance = Math.sqrt(dz * dz + dy * dy);
    const halfSeats = Math.floor(hall.seatsPerRow / 2);
    const seatSpacingX = 0.72;
    const aisleGap = 1.05;
    const totalWidth = (hall.seatsPerRow - 1) * seatSpacingX + aisleGap;
    let xOff = (seatObj.number - 1) * seatSpacingX;
    if (seatObj.number > halfSeats) xOff += aisleGap;
    const seatX = xOff - totalWidth / 2;

    const horizAngle = Math.round(Math.abs((Math.atan2(seatX, dz) * 180) / Math.PI));
    const vertAngle = Math.round((Math.atan2(dy, dz) * 180) / Math.PI);

    return {
      seat: seatObj,
      distanceMeters: distance.toFixed(1),
      horizAngle,
      vertAngle,
      hasWorldInfo: Boolean(info),
    };
  }, [activeSeatId, seats, hall, screenCenterY, screenZ]);

  if (!webglSupported) {
    return (
      <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-8 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-[#C5A16A] mx-auto" />
        <h3 className="font-editorial text-2xl text-[#F5F0EB]">
          3D Preview Unavailable (WebGL Disabled)
        </h3>
        <p className="text-sm text-[#89848A] max-w-md mx-auto">
          Your browser or device does not currently support WebGL. You can continue using the interactive 2D seat map with full demo geometry metrics.
        </p>
        {activeMetrics && (
          <div className="inline-block bg-[#111013] border border-[#2E282F] rounded px-5 py-3 text-xs text-[#F5F0EB]">
            Row {activeMetrics.seat.row} · Seat {activeMetrics.seat.number} · Est. Distance:{' '}
            {activeMetrics.distanceMeters}m (Demo Geometry)
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative bg-[#0c0a0d] border border-[#2E282F] rounded-lg overflow-hidden">
      {/* 3D Canvas */}
      <div ref={mountRef} className="w-full h-[380px] sm:h-[460px] lg:h-[520px] cursor-grab active:cursor-grabbing" />

      {/* Top Left Info Overlay */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-[#111013]/85 backdrop-blur-md border border-[#2E282F] rounded px-3.5 py-2.5 pointer-events-auto max-w-xs">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#C5A16A]">
            <Eye className="w-3.5 h-3.5" />
            <span>{viewMode === 'seat' ? 'Seated Eye-Level View' : '3D Auditorium Overview'}</span>
          </div>
          {activeMetrics ? (
            <div className="mt-1.5 space-y-1 text-xs text-[#F5F0EB]">
              <p className="font-semibold">
                Row {activeMetrics.seat.row} · Seat {activeMetrics.seat.number}{' '}
                <span className="text-[#C5A16A] uppercase text-[10px]">
                  ({activeMetrics.seat.category})
                </span>
              </p>
              <div className="flex items-center gap-3 text-[11px] text-[#89848A]">
                <span className="inline-flex items-center gap-1">
                  <Ruler className="w-3 h-3 text-[#C5A16A]" />
                  {activeMetrics.distanceMeters}m to screen
                </span>
                <span className="inline-flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[#C5A16A]" />
                  {activeMetrics.horizAngle}° offset
                </span>
              </div>
              <p className="text-[10px] text-[#89848A]/80">Demo auditorium geometry</p>
            </div>
          ) : (
            <p className="text-xs text-[#89848A] mt-1">
              Click any seat in 2D or 3D to inspect its view.
            </p>
          )}
        </div>

        {/* Camera Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          {activeMetrics && (
            <button
              type="button"
              onClick={() => handleViewFromSeat(activeMetrics.seat.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium border border-[#C5A16A]/40 shadow-lg transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#C5A16A]" />
              {t('btn_view_from_seat')}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#191619]/90 hover:bg-[#221E23] text-[#F5F0EB] text-xs border border-[#2E282F] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C5A16A]" />
            {t('btn_reset_camera')}
          </button>
          {onReturnTo2D && (
            <button
              type="button"
              onClick={onReturnTo2D}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#191619]/90 text-[#F5F0EB] text-xs border border-[#2E282F]"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#C5A16A]" />
              {t('btn_return_2d')}
            </button>
          )}
        </div>
      </div>

      {/* Bottom Selected Seats Quick Switcher */}
      {selectedSeats.length > 0 && (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#111013]/85 backdrop-blur-md border border-[#2E282F] rounded px-3 py-2 pointer-events-auto">
            <span className="text-[11px] text-[#89848A] mr-1">Compare Seats:</span>
            {selectedSeats.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleViewFromSeat(s.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  activeSeatId === s.id
                    ? 'bg-[#641E32] text-[#F5F0EB] border border-[#C5A16A]'
                    : 'bg-[#191619] text-[#89848A] hover:text-[#F5F0EB] border border-[#2E282F]'
                }`}
              >
                {s.row}-{s.number}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Eye, RotateCcw, Map as MapIcon, Compass, Ruler, AlertTriangle, Move } from 'lucide-react';
import { CinemaHall, SeatConfig } from '../types/cinema';
import { generateSeatsForHall } from '../data/hallsData';
import { useApp } from '../context/AppContext';

interface Cinema3DViewProps {
  hall: CinemaHall;
  movieTitle: string;
  movieBackdropUrl?: string;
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
  movieBackdropUrl,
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
  const viewModeRef = useRef<'overview' | 'seat'>('overview');

  const seats = useMemo(() => generateSeatsForHall(hall), [hall]);
  const occupiedSet = useMemo(() => new Set(occupiedSeats), [occupiedSeats]);
  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

  const seatMeshesRef = useRef<Map<string, { cushion: THREE.Mesh; back: THREE.Mesh; marker: THREE.Mesh }>>(new Map());
  const seatWorldPosRef = useRef<Map<string, SeatWorldPos>>(new Map());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Head-rotation state for seated eye-level mode
  const headLookRef = useRef({
    baseYaw: 0,
    basePitch: 0,
    yawOffset: 0,
    pitchOffset: 0,
    targetYawOffset: 0,
    targetPitchOffset: 0,
  });

  const tweenRef = useRef<{
    active: boolean;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    progress: number;
    targetMode: 'overview' | 'seat';
  } | null>(null);

  const onToggleSeatRef = useRef(onToggleSeat);
  onToggleSeatRef.current = onToggleSeat;
  const occupiedSetRef = useRef(occupiedSet);
  occupiedSetRef.current = occupiedSet;

  const screenZ = -4.2;
  const screenCenterY = hall.screenHeightMeters * 0.5 + 1.25;

  const animateCameraTo = useCallback(
    (endPos: THREE.Vector3, endTarget: THREE.Vector3, targetMode: 'overview' | 'seat') => {
      if (!cameraRef.current || !controlsRef.current) return;
      const currentLookTarget =
        viewModeRef.current === 'seat'
          ? cameraRef.current.position
              .clone()
              .add(new THREE.Vector3(0, 0, -1).applyQuaternion(cameraRef.current.quaternion).multiplyScalar(6))
          : controlsRef.current.target.clone();

      tweenRef.current = {
        active: true,
        startPos: cameraRef.current.position.clone(),
        endPos: endPos.clone(),
        startTarget: currentLookTarget,
        endTarget: endTarget.clone(),
        progress: 0,
        targetMode,
      };
    },
    []
  );

  const handleViewFromSeat = useCallback(
    (seatId?: string) => {
      const targetId =
        seatId || focusedSeatId || selectedSeats[0]?.id || seats[Math.floor(seats.length / 2)]?.id;
      if (!targetId) return;
      const info = seatWorldPosRef.current.get(targetId);
      if (!info) return;

      onFocusSeat(targetId);
      viewModeRef.current = 'seat';
      setViewMode('seat');

      if (controlsRef.current) {
        controlsRef.current.enabled = false;
      }

      // Compute natural forward direction from eyePosition to screen center
      const screenTarget = new THREE.Vector3(0, screenCenterY, screenZ);
      const dir = screenTarget.clone().sub(info.eyePosition).normalize();
      const baseYaw = Math.atan2(-dir.x, -dir.z);
      const basePitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.95, 0.95));

      headLookRef.current = {
        baseYaw,
        basePitch,
        yawOffset: 0,
        pitchOffset: 0,
        targetYawOffset: 0,
        targetPitchOffset: 0,
      };

      animateCameraTo(info.eyePosition, screenTarget, 'seat');
    },
    [focusedSeatId, selectedSeats, seats, onFocusSeat, animateCameraTo, screenCenterY, screenZ]
  );

  const handleResetCamera = useCallback(() => {
    viewModeRef.current = 'overview';
    setViewMode('overview');
    if (controlsRef.current) {
      controlsRef.current.enabled = true;
    }
    const overviewPos = new THREE.Vector3(0, 5.2, hall.rows * hall.rowSpacingMeters + 1.4);
    const overviewTarget = new THREE.Vector3(0, 2.2, -2.0);
    animateCameraTo(overviewPos, overviewTarget, 'overview');
  }, [hall.rows, hall.rowSpacingMeters, animateCameraTo]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09080b');
    scene.fog = new THREE.FogExp2('#09080b', 0.02);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 90);
    const initialCamPos = new THREE.Vector3(0, 5.2, hall.rows * hall.rowSpacingMeters + 1.4);
    camera.position.copy(initialCamPos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 2.5;
    controls.maxDistance = 19;
    controls.target.set(0, 2.2, -2.0);
    controlsRef.current = controls;

    // Auditorium dimensions
    const maxRowSeats = hall.rowSeatCounts
      ? Math.max(...hall.rowSeatCounts)
      : hall.seatsPerRow;
    const hallWidth = Math.max(15, maxRowSeats * 0.78 + 4.5);
    const hallDepth = hall.rows * hall.rowSpacingMeters + 12;
    const backWallZ = hallDepth - 5;

    // Atmospheric cinema lighting
    const ambient = new THREE.AmbientLight('#f5f0eb', 0.45);
    scene.add(ambient);

    // Dynamic screen bounce light illuminating the auditorium
    const screenBounce = new THREE.PointLight('#e6d5c3', 3.2, 28, 1.4);
    screenBounce.position.set(0, screenCenterY, screenZ + 2.2);
    scene.add(screenBounce);

    const ceilingLight = new THREE.DirectionalLight('#f5e6d8', 0.55);
    ceilingLight.position.set(0, 9.5, 4);
    ceilingLight.castShadow = true;
    scene.add(ceilingLight);

    // Main stage floor
    const stageFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, 9),
      new THREE.MeshStandardMaterial({ color: '#110e12', roughness: 0.85 })
    );
    stageFloor.rotation.x = -Math.PI / 2;
    stageFloor.position.set(0, 0, -1.5);
    stageFloor.receiveShadow = true;
    scene.add(stageFloor);

    // Load movie backdrop image for realistic cinema screen projection
    const projCanvas = document.createElement('canvas');
    projCanvas.width = 1024;
    projCanvas.height = 512;
    const ctx = projCanvas.getContext('2d');
    const screenTex = new THREE.CanvasTexture(projCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;

    let backdropImg: HTMLImageElement | null = null;
    let backdropLoaded = false;
    if (movieBackdropUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        backdropImg = img;
        backdropLoaded = true;
      };
      img.src = movieBackdropUrl;
    }

    // Floating Silver Screen (curved)
    const screenGeo = new THREE.PlaneGeometry(hall.screenWidthMeters, hall.screenHeightMeters, 32, 1);
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const normX = x / (hall.screenWidthMeters / 2);
      posAttr.setZ(i, normX * normX * 0.65);
    }
    screenGeo.computeVertexNormals();

    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, screenCenterY, screenZ);
    scene.add(screenMesh);

    // Subtle dark velvet masking frame & bias glow behind screen
    const backingMesh = new THREE.Mesh(
      new THREE.BoxGeometry(hall.screenWidthMeters + 0.35, hall.screenHeightMeters + 0.35, 0.12),
      new THREE.MeshStandardMaterial({ color: '#070608', roughness: 0.9 })
    );
    backingMesh.position.set(0, screenCenterY, screenZ - 0.12);
    scene.add(backingMesh);

    // Velvet stage curtains on left & right of screen
    const curtainMat = new THREE.MeshStandardMaterial({ color: '#2b0b15', roughness: 0.9 });
    [-1, 1].forEach((side) => {
      const curtain = new THREE.Mesh(
        new THREE.BoxGeometry((hallWidth - hall.screenWidthMeters) / 2, 9, 0.4),
        curtainMat
      );
      curtain.position.set(
        side * (hall.screenWidthMeters / 2 + (hallWidth - hall.screenWidthMeters) / 4 + 0.1),
        4.5,
        screenZ - 0.1
      );
      scene.add(curtain);
    });

    // Subtle projector beam cone from rear projection booth to screen
    const beamLength = backWallZ - screenZ - 1.0;
    const beamGeo = new THREE.ConeGeometry(hall.screenWidthMeters * 0.42, beamLength, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#f5e8d8',
      transparent: true,
      opacity: 0.032,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.rotation.x = Math.PI / 2;
    beamMesh.position.set(0, screenCenterY + 1.2, (backWallZ + screenZ) / 2);
    scene.add(beamMesh);

    // Acoustic side walls, back wall & ceiling
    const wallMat = new THREE.MeshStandardMaterial({ color: '#171217', roughness: 0.88 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.2, hallDepth), wallMat);
    leftWall.position.set(-hallWidth / 2, 4.6, hallDepth / 2 - 5);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.2, hallDepth), wallMat);
    rightWall.position.set(hallWidth / 2, 4.6, hallDepth / 2 - 5);
    scene.add(rightWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(hallWidth, 9.2, 0.4), wallMat);
    backWall.position.set(0, 4.6, backWallZ);
    scene.add(backWall);

    // Projection booth window on back wall
    const boothWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 0.6),
      new THREE.MeshBasicMaterial({ color: '#fff3e0' })
    );
    boothWindow.position.set(0, 6.2, backWallZ - 0.22);
    boothWindow.rotation.y = Math.PI;
    scene.add(boothWindow);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, hallDepth),
      new THREE.MeshStandardMaterial({ color: '#0c0a0d', roughness: 0.95 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 9.0, hallDepth / 2 - 5);
    scene.add(ceiling);

    // Warm architectural wall sconces
    const sconceMat = new THREE.MeshBasicMaterial({ color: '#C5A16A' });
    for (let z = -1; z < backWallZ - 1; z += 3.0) {
      [-hallWidth / 2 + 0.25, hallWidth / 2 - 0.25].forEach((x) => {
        const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.16), sconceMat);
        sconce.position.set(x, 3.6, z);
        scene.add(sconce);
      });
    }

    // Tiered rows & seats
    seatMeshesRef.current.clear();
    seatWorldPosRef.current.clear();

    const tierMat = new THREE.MeshStandardMaterial({ color: '#1b151a', roughness: 0.92 });
    const ledMat = new THREE.MeshBasicMaterial({ color: '#C5A16A' });
    const armMat = new THREE.MeshStandardMaterial({ color: '#141115', roughness: 0.6 });

    const seatSpacingX = 0.70;
    const aisleGap = 1.0;

    for (let r = 0; r < hall.rows; r++) {
      const tierY = r * hall.tierRiseMeters;
      const tierZ = 1.4 + r * hall.rowSpacingMeters;

      const tierMesh = new THREE.Mesh(
        new THREE.BoxGeometry(hallWidth - 0.4, tierY + 0.2, hall.rowSpacingMeters),
        tierMat
      );
      tierMesh.position.set(0, (tierY - 0.2) / 2, tierZ);
      tierMesh.receiveShadow = true;
      scene.add(tierMesh);

      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.025, 0.06), ledMat);
      ledStrip.position.set(0, tierY + 0.02, tierZ - hall.rowSpacingMeters / 2 + 0.06);
      scene.add(ledStrip);
    }

    const clickableMeshes: THREE.Mesh[] = [];

    seats.forEach((seat) => {
      const r = seat.rowIndex;
      const rowCount = hall.rowSeatCounts?.[r] ?? hall.seatsPerRow;
      const halfSeats = Math.floor(rowCount / 2);

      const tierY = r * hall.tierRiseMeters;
      const seatZ = 1.4 + r * hall.rowSpacingMeters;

      const totalWidth = (rowCount - 1) * seatSpacingX + aisleGap;
      let xOffset = (seat.number - 1) * seatSpacingX;
      if (seat.number > halfSeats) xOffset += aisleGap;
      const seatX = xOffset - totalWidth / 2;

      const seatGroup = new THREE.Group();
      seatGroup.position.set(seatX, tierY, seatZ);

      const cushionMat = new THREE.MeshStandardMaterial({ color: '#2e1b22', roughness: 0.75 });
      const backMat = new THREE.MeshStandardMaterial({ color: '#2e1b22', roughness: 0.75 });

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.14, 0.48), cushionMat);
      cushion.position.set(0, 0.42, 0);
      cushion.castShadow = true;
      cushion.userData = { seat };
      seatGroup.add(cushion);

      const back = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.68, 0.12), backMat);
      back.position.set(0, 0.74, 0.21);
      back.rotation.x = 0.08;
      back.castShadow = true;
      back.userData = { seat };
      seatGroup.add(back);

      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.44), armMat);
      leftArm.position.set(-0.26, 0.54, 0.02);
      seatGroup.add(leftArm);

      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.44), armMat);
      rightArm.position.set(0.26, 0.54, 0.02);
      seatGroup.add(rightArm);

      const marker = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.05, 0.08),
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

    // Pointer interaction: Seated head-turn + 3D seat tap
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointerPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointerPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || viewModeRef.current !== 'seat' || tweenRef.current?.active) return;
      const dx = e.clientX - lastPointerPos.x;
      const dy = e.clientY - lastPointerPos.y;
      lastPointerPos = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.0045;
      const hl = headLookRef.current;
      hl.targetYawOffset = THREE.MathUtils.clamp(hl.targetYawOffset + dx * sensitivity, -1.25, 1.25);
      hl.targetPitchOffset = THREE.MathUtils.clamp(hl.targetPitchOffset + dy * sensitivity, -0.45, 0.55);
    };

    const handlePointerUp = (e: PointerEvent) => {
      isDragging = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 7) return;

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
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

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

    let animId = 0;
    let time = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      time += 0.016;

      // Render realistic cinema screen frame
      if (ctx) {
        ctx.fillStyle = '#070608';
        ctx.fillRect(0, 0, 1024, 512);

        if (backdropLoaded && backdropImg) {
          // Draw movie still in 2.39:1 cinematic aspect with subtle Ken Burns drift
          const zoom = 1.03 + Math.sin(time * 0.25) * 0.02;
          const dw = 1024 * zoom;
          const dh = 430 * zoom;
          ctx.drawImage(backdropImg, (1024 - dw) / 2, 41 + (430 - dh) / 2, dw, dh);

          // Cinema dark vignette & projection warmth
          const vig = ctx.createRadialGradient(512, 256, 120, 512, 256, 560);
          vig.addColorStop(0, 'rgba(0,0,0,0.05)');
          vig.addColorStop(1, 'rgba(0,0,0,0.55)');
          ctx.fillStyle = vig;
          ctx.fillRect(0, 41, 1024, 430);
        } else {
          const grad = ctx.createLinearGradient(0, 41, 1024, 471);
          grad.addColorStop(0, '#1a0c12');
          grad.addColorStop(0.5, '#4e1828');
          grad.addColorStop(1, '#121015');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 41, 1024, 430);
        }

        // Letterbox cinema bars
        ctx.fillStyle = '#040305';
        ctx.fillRect(0, 0, 1024, 41);
        ctx.fillRect(0, 471, 1024, 41);

        // Subtle movie title watermark in bottom-left of frame
        ctx.fillStyle = 'rgba(245, 240, 235, 0.85)';
        ctx.font = '600 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(movieTitle.toUpperCase(), 512, 442);

        // Subtle projector light flicker
        const flicker = 3.0 + Math.sin(time * 7.0) * 0.15;
        screenBounce.intensity = flicker;
        screenTex.needsUpdate = true;
      }

      // Camera transition tween
      if (tweenRef.current?.active) {
        const tw = tweenRef.current;
        tw.progress = Math.min(1, tw.progress + 0.038);
        const ease = 1 - Math.pow(1 - tw.progress, 3);
        camera.position.lerpVectors(tw.startPos, tw.endPos, ease);
        const lookPt = new THREE.Vector3().lerpVectors(tw.startTarget, tw.endTarget, ease);
        camera.lookAt(lookPt);
        if (tw.targetMode === 'overview') {
          controls.target.copy(lookPt);
        }
        if (tw.progress >= 1) {
          tw.active = false;
        }
      } else if (viewModeRef.current === 'seat') {
        // Smooth head rotation in place (camera position stays fixed in the seat!)
        const hl = headLookRef.current;
        hl.yawOffset += (hl.targetYawOffset - hl.yawOffset) * 0.15;
        hl.pitchOffset += (hl.targetPitchOffset - hl.pitchOffset) * 0.15;
        const euler = new THREE.Euler(
          hl.basePitch + hl.pitchOffset,
          hl.baseYaw + hl.yawOffset,
          0,
          'YXZ'
        );
        camera.quaternion.setFromEuler(euler);
      } else {
        controls.update();
        // Clamp overview camera strictly INSIDE the auditorium walls/ceiling/floor
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -hallWidth / 2 + 0.9, hallWidth / 2 - 0.9);
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.4, 7.6);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -0.5, backWallZ - 0.9);
        controls.target.x = THREE.MathUtils.clamp(controls.target.x, -hallWidth / 3, hallWidth / 3);
        controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.8, 5.5);
        controls.target.z = THREE.MathUtils.clamp(controls.target.z, screenZ, backWallZ - 2.0);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, [hall, movieTitle, movieBackdropUrl, seats, screenCenterY, screenZ]);

  // Synchronize seat colors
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

  const activeSeatId = focusedSeatId || selectedSeats[0]?.id || null;
  const activeMetrics = useMemo(() => {
    if (!activeSeatId) return null;
    const seatObj = seats.find((s) => s.id === activeSeatId);
    if (!seatObj) return null;

    const r = seatObj.rowIndex;
    const rowCount = hall.rowSeatCounts?.[r] ?? hall.seatsPerRow;
    const halfSeats = Math.floor(rowCount / 2);
    const seatZ = 1.4 + r * hall.rowSpacingMeters;
    const dz = seatZ - screenZ;
    const dy = screenCenterY - (r * hall.tierRiseMeters + 1.18);
    const distance = Math.sqrt(dz * dz + dy * dy);

    const seatSpacingX = 0.70;
    const aisleGap = 1.0;
    const totalWidth = (rowCount - 1) * seatSpacingX + aisleGap;
    let xOff = (seatObj.number - 1) * seatSpacingX;
    if (seatObj.number > halfSeats) xOff += aisleGap;
    const seatX = xOff - totalWidth / 2;

    const horizAngle = Math.round(Math.abs((Math.atan2(seatX, dz) * 180) / Math.PI));

    return {
      seat: seatObj,
      distanceMeters: distance.toFixed(1),
      horizAngle,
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
          Your browser does not support WebGL. Continue using the interactive 2D seat map.
        </p>
      </div>
    );
  }

  return (
    <div className="relative bg-[#09080b] border border-[#2E282F] rounded-lg overflow-hidden">
      {/* 3D Canvas with touch-action: none so mobile swipes rotate smoothly */}
      <div
        ref={mountRef}
        style={{ touchAction: 'none' }}
        className="w-full h-[380px] sm:h-[460px] lg:h-[540px] cursor-grab active:cursor-grabbing"
      />

      {/* Top Overlay */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-[#111013]/85 backdrop-blur-md border border-[#2E282F] rounded px-3 py-2 pointer-events-auto max-w-[260px]">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#C5A16A]">
            <Eye className="w-3.5 h-3.5" />
            <span>{viewMode === 'seat' ? 'Seated Head-Turn View' : '3D Auditorium Overview'}</span>
          </div>
          {activeMetrics ? (
            <div className="mt-1 space-y-0.5 text-xs text-[#F5F0EB]">
              <p className="font-semibold">
                Row {activeMetrics.seat.row} · Seat {activeMetrics.seat.number}{' '}
                <span className="text-[#C5A16A] uppercase text-[10px]">
                  ({activeMetrics.seat.category})
                </span>
              </p>
              <div className="flex items-center gap-3 text-[11px] text-[#89848A]">
                <span className="inline-flex items-center gap-1">
                  <Ruler className="w-3 h-3 text-[#C5A16A]" />
                  {activeMetrics.distanceMeters}m
                </span>
                <span className="inline-flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[#C5A16A]" />
                  {activeMetrics.horizAngle}° offset
                </span>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-[#89848A] mt-1">
              Tap a seat in 2D or 3D, then view from it.
            </p>
          )}
        </div>

        {/* Camera Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
          {activeMetrics && (
            <button
              type="button"
              onClick={() => handleViewFromSeat(activeMetrics.seat.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium border border-[#C5A16A]/40 shadow-lg transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#C5A16A]" />
              {t('btn_view_from_seat')}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded bg-[#191619]/90 hover:bg-[#221E23] text-[#F5F0EB] text-xs border border-[#2E282F] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C5A16A]" />
            {t('btn_reset_camera')}
          </button>
          {onReturnTo2D && (
            <button
              type="button"
              onClick={onReturnTo2D}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded bg-[#191619]/90 text-[#F5F0EB] text-xs border border-[#2E282F]"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#C5A16A]" />
              2D
            </button>
          )}
        </div>
      </div>

      {/* Bottom Helper & Seat Switcher */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {viewMode === 'seat' && (
          <div className="inline-flex items-center gap-1.5 bg-[#111013]/85 backdrop-blur-md border border-[#2E282F] rounded px-2.5 py-1.5 text-[11px] text-[#89848A]">
            <Move className="w-3.5 h-3.5 text-[#C5A16A]" />
            <span>Drag / swipe to turn your head</span>
          </div>
        )}

        {selectedSeats.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 bg-[#111013]/85 backdrop-blur-md border border-[#2E282F] rounded px-2.5 py-1.5 pointer-events-auto ml-auto">
            <span className="text-[11px] text-[#89848A] mr-1">Seats:</span>
            {selectedSeats.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleViewFromSeat(s.id)}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                  activeSeatId === s.id
                    ? 'bg-[#641E32] text-[#F5F0EB] border border-[#C5A16A]'
                    : 'bg-[#191619] text-[#89848A] hover:text-[#F5F0EB] border border-[#2E282F]'
                }`}
              >
                {s.row}-{s.number}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

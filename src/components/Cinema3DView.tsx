import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import {
  Eye,
  RotateCcw,
  Map as MapIcon,
  AlertTriangle,
  Sun,
  Moon,
  Sparkles,
  Play,
  Square,
} from 'lucide-react';
import { CinemaHall, SeatConfig } from '../types/cinema';
import { generateSeatsForHall } from '../data/hallsData';
import { useApp } from '../context/AppContext';

interface Cinema3DViewProps {
  hall: CinemaHall;
  movieTitle: string;
  movieBackdropUrl?: string;
  movieTrailerMp4Url?: string;
  movieTrailerYoutubeId?: string;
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

function createFabricBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const v = 110 + Math.floor(Math.random() * 40);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

function createCarpetTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#120f13';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  return tex;
}

export const Cinema3DView: React.FC<Cinema3DViewProps> = ({
  hall,
  movieTitle,
  movieBackdropUrl,
  movieTrailerMp4Url,
  movieTrailerYoutubeId,
  occupiedSeats,
  selectedSeats,
  focusedSeatId,
  onFocusSeat,
  onToggleSeat,
  onReturnTo2D,
}) => {
  const { t } = useApp();
  const webglMountRef = useRef<HTMLDivElement>(null);
  const cssMountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [viewMode, setViewMode] = useState<'overview' | 'seat'>('overview');
  const [lightsOff, setLightsOff] = useState(false);
  const [playingTrailer, setPlayingTrailer] = useState(false);

  const viewModeRef = useRef<'overview' | 'seat'>('overview');
  const lightsOffRef = useRef(false);
  const playingTrailerRef = useRef(false);

  const seats = useMemo(() => generateSeatsForHall(hall), [hall]);
  const occupiedSet = useMemo(() => new Set(occupiedSeats), [occupiedSeats]);
  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

  const seatMeshesRef = useRef<
    Map<
      string,
      {
        cushion: THREE.Mesh;
        back: THREE.Mesh;
        headrest: THREE.Mesh;
        bolsterL: THREE.Mesh;
        bolsterR: THREE.Mesh;
        baseGlow: THREE.Mesh;
      }
    >
  >(new Map());
  const seatWorldPosRef = useRef<Map<string, SeatWorldPos>>(new Map());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const screenMeshRef = useRef<{
    mesh: THREE.Mesh;
    fallbackMat: THREE.MeshBasicMaterial;
    cutoutMat: THREE.MeshBasicMaterial;
  } | null>(null);
  const cssVideoContainerRef = useRef<HTMLDivElement | null>(null);
  const lightingRef = useRef<{
    ambient: THREE.AmbientLight;
    ceiling: THREE.DirectionalLight;
    sconces: THREE.MeshBasicMaterial;
    scene: THREE.Scene;
  } | null>(null);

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
  const screenCenterY = hall.screenHeightMeters * 0.5 + 0.95;

  const toggleCinemaLights = () => {
    setLightsOff((prev) => {
      const next = !prev;
      lightsOffRef.current = next;
      return next;
    });
  };

  // Reset trailer state when switching hall or movie
  useEffect(() => {
    setPlayingTrailer(false);
    playingTrailerRef.current = false;
  }, [hall.id, movieTitle]);

  // Toggle real trailer directly inside the 3D screen cutout
  useEffect(() => {
    playingTrailerRef.current = playingTrailer;
    const scr = screenMeshRef.current;
    const holder = cssVideoContainerRef.current;
    if (!scr || !holder) return;

    if (playingTrailer) {
      scr.mesh.material = scr.cutoutMat;
      holder.innerHTML = '';
      if (movieTrailerMp4Url) {
        const video = document.createElement('video');
        video.src = movieTrailerMp4Url;
        video.autoplay = true;
        video.loop = true;
        video.playsInline = true;
        video.controls = true;
        video.style.width = '100%';
        video.style.height = '100%';
        video.style.objectFit = 'cover';
        holder.appendChild(video);
        video.play().catch(() => {});
      } else {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube.com/embed/${movieTrailerYoutubeId || 'gNtfTK9uoAo'}?autoplay=1&rel=0&modestbranding=1`;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = '0';
        iframe.allow = 'autoplay; encrypted-media';
        holder.appendChild(iframe);
      }
    } else {
      scr.mesh.material = scr.fallbackMat;
      holder.innerHTML = '';
    }
  }, [playingTrailer, movieTrailerMp4Url, movieTrailerYoutubeId]);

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
    const overviewPos = new THREE.Vector3(0, 4.9, hall.rows * hall.rowSpacingMeters + 1.2);
    const overviewTarget = new THREE.Vector3(0, 2.0, -2.0);
    animateCameraTo(overviewPos, overviewTarget, 'overview');
  }, [hall.rows, hall.rowSpacingMeters, animateCameraTo]);

  useEffect(() => {
    const webglContainer = webglMountRef.current;
    const cssContainer = cssMountRef.current;
    if (!webglContainer || !cssContainer) return;

    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) {
      setWebglSupported(false);
      return;
    }

    RectAreaLightUniformsLib.init();

    const width = webglContainer.clientWidth || 800;
    const height = webglContainer.clientHeight || 500;

    // WebGL Renderer with alpha: true so CSS3D video shows cleanly through the screen cutout!
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    webglContainer.innerHTML = '';
    webglContainer.appendChild(renderer.domElement);

    // CSS3D Renderer positioned underneath WebGL for real in-screen video playback
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(width, height);
    cssContainer.innerHTML = '';
    cssContainer.appendChild(cssRenderer.domElement);

    const scene = new THREE.Scene();
    const cssScene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.25;

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 90);
    const initialCamPos = new THREE.Vector3(0, 4.9, hall.rows * hall.rowSpacingMeters + 1.2);
    camera.position.copy(initialCamPos);
    cameraRef.current = camera;

    // Create CSS3DObject sized and positioned to match the 3D cinema screen
    const cssWidthPx = 1024;
    const cssHeightPx = Math.round(1024 * (hall.screenHeightMeters / hall.screenWidthMeters));
    const videoHolder = document.createElement('div');
    videoHolder.style.width = `${cssWidthPx}px`;
    videoHolder.style.height = `${cssHeightPx}px`;
    videoHolder.style.backgroundColor = '#050407';
    cssVideoContainerRef.current = videoHolder;

    const cssScreenObj = new CSS3DObject(videoHolder);
    const scaleFactor = hall.screenWidthMeters / cssWidthPx;
    cssScreenObj.scale.set(scaleFactor, scaleFactor, 1);
    cssScreenObj.position.set(0, screenCenterY, screenZ - 0.02);
    cssScene.add(cssScreenObj);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 2.5;
    controls.maxDistance = 19;
    controls.target.set(0, 2.0, -2.0);
    controlsRef.current = controls;

    const isVipHall = hall.id === 'vip-hall';
    const maxRowSeats = hall.rowSeatCounts
      ? Math.max(...hall.rowSeatCounts)
      : hall.seatsPerRow;
    const seatSpacingX = isVipHall ? 0.90 : 0.62;
    const sideAisleWidth = 1.45;
    const hallWidth = Math.max(14.5, maxRowSeats * seatSpacingX + sideAisleWidth * 2 + 0.8);
    const hallDepth = hall.rows * hall.rowSpacingMeters + 12;
    const backWallZ = hallDepth - 5;

    const ambient = new THREE.AmbientLight('#f5f0eb', 0.30);
    scene.add(ambient);

    const screenAreaLight = new THREE.RectAreaLight(
      '#ffe9d1',
      3.8,
      hall.screenWidthMeters,
      hall.screenHeightMeters
    );
    screenAreaLight.position.set(0, screenCenterY, screenZ + 0.25);
    screenAreaLight.lookAt(0, screenCenterY - 0.5, 5);
    scene.add(screenAreaLight);

    const ceilingLight = new THREE.DirectionalLight('#f5e6d8', 0.55);
    ceilingLight.position.set(0, 9.5, 4);
    scene.add(ceilingLight);

    const sconceMat = new THREE.MeshBasicMaterial({ color: '#e8b976' });
    lightingRef.current = { ambient, ceiling: ceilingLight, sconces: sconceMat, scene };

    const fabricBumpTex = createFabricBumpTexture();
    const carpetTex = createCarpetTexture();

    const stageFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, 9),
      new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.94 })
    );
    stageFloor.rotation.x = -Math.PI / 2;
    stageFloor.position.set(0, 0, -1.5);
    stageFloor.receiveShadow = true;
    scene.add(stageFloor);

    // Cinema Screen (512x256 canvas drawn only once / on image load for 60fps performance)
    const projCanvas = document.createElement('canvas');
    projCanvas.width = 512;
    projCanvas.height = 256;
    const ctx = projCanvas.getContext('2d');
    const fallbackTex = new THREE.CanvasTexture(projCanvas);
    fallbackTex.colorSpace = THREE.SRGBColorSpace;

    const drawStaticScreen = (img: HTMLImageElement | null) => {
      if (!ctx) return;
      ctx.fillStyle = '#070608';
      ctx.fillRect(0, 0, 512, 256);

      if (img) {
        ctx.drawImage(img, 0, 20, 512, 216);
      } else {
        const grad = ctx.createLinearGradient(0, 20, 512, 236);
        grad.addColorStop(0, '#14090f');
        grad.addColorStop(0.5, '#5c1a2e');
        grad.addColorStop(1, '#121018');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 20, 512, 216);

        const spot = ctx.createRadialGradient(256, 128, 12, 256, 128, 210);
        spot.addColorStop(0, 'rgba(197, 161, 106, 0.42)');
        spot.addColorStop(1, 'rgba(17, 16, 19, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 20, 512, 216);
      }

      ctx.fillStyle = '#040305';
      ctx.fillRect(0, 0, 512, 20);
      ctx.fillRect(0, 236, 512, 20);

      ctx.fillStyle = 'rgba(245, 240, 235, 0.9)';
      ctx.font = '600 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(movieTitle.toUpperCase(), 256, 222);

      fallbackTex.needsUpdate = true;
    };

    drawStaticScreen(null);

    if (movieBackdropUrl && movieBackdropUrl.includes('image.tmdb.org')) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawStaticScreen(img);
      img.src = movieBackdropUrl;
    }

    const screenGeo = new THREE.PlaneGeometry(hall.screenWidthMeters, hall.screenHeightMeters, 32, 1);
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const normX = x / (hall.screenWidthMeters / 2);
      posAttr.setZ(i, normX * normX * 0.65);
    }
    screenGeo.computeVertexNormals();

    const fallbackMat = new THREE.MeshBasicMaterial({ map: fallbackTex });
    const cutoutMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      transparent: true,
      blending: THREE.NoBlending,
    });
    const screenMesh = new THREE.Mesh(screenGeo, fallbackMat);
    screenMesh.position.set(0, screenCenterY, screenZ);
    scene.add(screenMesh);
    screenMeshRef.current = { mesh: screenMesh, fallbackMat, cutoutMat };

    // Left/Right/Top/Bottom screen border frame (instead of solid backing box so CSS3D shows through!)
    const frameMat = new THREE.MeshStandardMaterial({ color: '#040305', roughness: 0.92 });
    const topFrame = new THREE.Mesh(
      new THREE.BoxGeometry(hall.screenWidthMeters + 0.3, 0.14, 0.16),
      frameMat
    );
    topFrame.position.set(0, screenCenterY + hall.screenHeightMeters / 2 + 0.06, screenZ);
    scene.add(topFrame);

    const bottomFrame = new THREE.Mesh(
      new THREE.BoxGeometry(hall.screenWidthMeters + 0.3, 0.14, 0.16),
      frameMat
    );
    bottomFrame.position.set(0, screenCenterY - hall.screenHeightMeters / 2 - 0.06, screenZ);
    scene.add(bottomFrame);

    // Acoustic matte dark walls (front wall has cutout around screen or sits behind CSS3D)
    const wallMat = new THREE.MeshStandardMaterial({ color: '#100d11', roughness: 0.92 });
    const panelMat = new THREE.MeshStandardMaterial({ color: '#181319', roughness: 0.85 });

    const sideCurtainW = Math.max(0.5, (hallWidth - hall.screenWidthMeters) / 2);
    [-1, 1].forEach((side) => {
      const fSide = new THREE.Mesh(new THREE.BoxGeometry(sideCurtainW, 9.2, 0.4), wallMat);
      fSide.position.set(side * (hall.screenWidthMeters / 2 + sideCurtainW / 2), 4.6, screenZ - 0.25);
      scene.add(fSide);
    });

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.2, hallDepth), wallMat);
    leftWall.position.set(-hallWidth / 2, 4.6, hallDepth / 2 - 5);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.2, hallDepth), wallMat);
    rightWall.position.set(hallWidth / 2, 4.6, hallDepth / 2 - 5);
    scene.add(rightWall);

    const speakerMat = new THREE.MeshStandardMaterial({ color: '#08070a', roughness: 0.55 });
    for (let z = -1.5; z < backWallZ - 0.5; z += 2.1) {
      [-1, 1].forEach((side) => {
        const xWall = side * (hallWidth / 2 - 0.24);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 7.6, 1.65), panelMat);
        panel.position.set(xWall, 4.2, z);
        scene.add(panel);
      });
    }

    for (let z = 1.5; z < backWallZ - 1.5; z += 3.6) {
      [-1, 1].forEach((side) => {
        const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.28), speakerMat);
        speaker.position.set(side * (hallWidth / 2 - 0.34), 4.8, z);
        speaker.rotation.z = side * 0.25;
        scene.add(speaker);
      });
    }

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(hallWidth, 9.2, 0.4), wallMat);
    backWall.position.set(0, 4.6, backWallZ);
    scene.add(backWall);

    const boothWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.55),
      new THREE.MeshBasicMaterial({ color: '#fff3e0' })
    );
    boothWindow.position.set(0, 6.2, backWallZ - 0.22);
    boothWindow.rotation.y = Math.PI;
    scene.add(boothWindow);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, hallDepth),
      new THREE.MeshStandardMaterial({ color: '#070609', roughness: 0.96 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 9.0, hallDepth / 2 - 5);
    scene.add(ceiling);

    for (let z = -0.5; z < backWallZ - 1; z += 3.6) {
      [-hallWidth / 2 + 0.26, hallWidth / 2 - 0.26].forEach((x) => {
        const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.3, 0.05), sconceMat);
        sconce.position.set(x, 3.3, z);
        scene.add(sconce);
      });
    }

    seatMeshesRef.current.clear();
    seatWorldPosRef.current.clear();

    const tierMat = new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.94 });
    const ledMat = new THREE.MeshBasicMaterial({ color: '#c4833e' });

    for (let r = 0; r < hall.rows; r++) {
      const tierY = r * hall.tierRiseMeters;
      const tierZ = 1.4 + r * hall.rowSpacingMeters;
      const rowCount = hall.rowSeatCounts?.[r] ?? hall.seatsPerRow;
      const rowSpan = (rowCount - 1) * seatSpacingX + 0.7;

      const tierMesh = new THREE.Mesh(
        new THREE.BoxGeometry(hallWidth - 0.4, tierY + 0.2, hall.rowSpacingMeters),
        tierMat
      );
      tierMesh.position.set(0, (tierY - 0.2) / 2, tierZ);
      tierMesh.receiveShadow = true;
      scene.add(tierMesh);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(rowSpan, 0.012, 0.02), ledMat);
      strip.position.set(0, tierY + 0.01, tierZ - hall.rowSpacingMeters / 2 + 0.02);
      scene.add(strip);

      [-1, 1].forEach((side) => {
        const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.014, 0.03), ledMat);
        sideLed.position.set(
          side * (hallWidth / 2 - sideAisleWidth / 2 - 0.25),
          tierY + 0.015,
          tierZ - hall.rowSpacingMeters / 2 + 0.04
        );
        scene.add(sideLed);
      });
    }

    const railMat = new THREE.MeshStandardMaterial({ color: '#222026', roughness: 0.3, metalness: 0.8 });
    const frontRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, hallWidth - 3.5, 12), railMat);
    frontRail.rotation.z = Math.PI / 2;
    frontRail.position.set(0, 0.75, 0.65);
    scene.add(frontRail);

    const cushionGeo = new RoundedBoxGeometry(isVipHall ? 0.64 : 0.54, 0.14, isVipHall ? 0.56 : 0.48, 4, 0.05);
    const backGeo = new RoundedBoxGeometry(isVipHall ? 0.58 : 0.48, 0.64, 0.13, 4, 0.05);
    const bolsterGeo = new RoundedBoxGeometry(0.085, 0.58, 0.16, 4, 0.035);
    const headrestGeo = new RoundedBoxGeometry(isVipHall ? 0.48 : 0.42, 0.19, 0.12, 4, 0.045);
    const armGeo = new RoundedBoxGeometry(isVipHall ? 0.10 : 0.075, 0.07, 0.46, 3, 0.025);
    const armSupportGeo = new THREE.BoxGeometry(0.052, 0.24, 0.065);
    const cupGeo = new THREE.CylinderGeometry(0.036, 0.03, 0.045, 14);
    const pedestalGeo = new THREE.CylinderGeometry(0.042, 0.068, 0.36, 12);
    const footrestGeo = new RoundedBoxGeometry(0.56, 0.09, 0.32, 3, 0.035);
    const tableTopGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.025, 18);
    const tablePostGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.36, 10);
    const baseGlowGeo = new THREE.RingGeometry(0.18, 0.28, 24);

    const armMat = new THREE.MeshStandardMaterial({ color: '#141115', roughness: 0.35, metalness: 0.25 });
    const metalMat = new THREE.MeshStandardMaterial({ color: '#26242c', roughness: 0.25, metalness: 0.85 });
    const cupMat = new THREE.MeshStandardMaterial({ color: '#09080b', roughness: 0.35 });
    const tableMat = new THREE.MeshStandardMaterial({ color: '#2a1d19', roughness: 0.35, metalness: 0.1 });

    // Shared materials (reduces GPU material swaps by 98% for smooth 60fps on mobile)
    const sharedMats = {
      stdMain: new THREE.MeshStandardMaterial({ color: '#242028', bumpMap: fabricBumpTex, bumpScale: 0.015, roughness: 0.82 }),
      stdHead: new THREE.MeshStandardMaterial({ color: '#2d2832', bumpMap: fabricBumpTex, bumpScale: 0.015, roughness: 0.78 }),
      stdBolster: new THREE.MeshStandardMaterial({ color: '#1c1920', bumpMap: fabricBumpTex, bumpScale: 0.015, roughness: 0.84 }),
      vipMain: new THREE.MeshStandardMaterial({ color: '#30221c', bumpMap: fabricBumpTex, bumpScale: 0.008, roughness: 0.38 }),
      vipHead: new THREE.MeshStandardMaterial({ color: '#3b2a22', bumpMap: fabricBumpTex, bumpScale: 0.008, roughness: 0.34 }),
      vipBolster: new THREE.MeshStandardMaterial({ color: '#261b16', bumpMap: fabricBumpTex, bumpScale: 0.008, roughness: 0.42 }),
      occ: new THREE.MeshStandardMaterial({ color: '#1a181c', roughness: 0.85 }),
      selMain: new THREE.MeshStandardMaterial({ color: '#801B39', emissive: '#2b0914', roughness: 0.72 }),
      selHead: new THREE.MeshStandardMaterial({ color: '#962144', emissive: '#2b0914', roughness: 0.68 }),
      selBolster: new THREE.MeshStandardMaterial({ color: '#6b142e', emissive: '#2b0914', roughness: 0.75 }),
    };

    const clickableMeshes: THREE.Mesh[] = [];

    seats.forEach((seat) => {
      const r = seat.rowIndex;
      const rowCount = hall.rowSeatCounts?.[r] ?? hall.seatsPerRow;

      const tierY = r * hall.tierRiseMeters;
      const seatZ = 1.4 + r * hall.rowSpacingMeters;

      const totalWidth = (rowCount - 1) * seatSpacingX;
      const seatX = (seat.number - 1) * seatSpacingX - totalWidth / 2;

      const seatGroup = new THREE.Group();
      seatGroup.position.set(seatX, tierY, seatZ);
      seatGroup.rotation.y = Math.atan2(-seatX, seatZ - screenZ) * 0.28;

      const isVipSeat = isVipHall || seat.category === 'vip';
      const initMain = isVipSeat ? sharedMats.vipMain : sharedMats.stdMain;
      const initHead = isVipSeat ? sharedMats.vipHead : sharedMats.stdHead;
      const initBolster = isVipSeat ? sharedMats.vipBolster : sharedMats.stdBolster;

      const pedestal = new THREE.Mesh(pedestalGeo, metalMat);
      pedestal.position.set(0, 0.18, 0.04);
      seatGroup.add(pedestal);

      const cushion = new THREE.Mesh(cushionGeo, initMain);
      cushion.position.set(0, 0.40, 0);
      cushion.rotation.x = isVipSeat ? -0.10 : -0.06;
      cushion.userData = { seat, sharedMats };
      seatGroup.add(cushion);

      const back = new THREE.Mesh(backGeo, initMain);
      back.position.set(0, 0.71, 0.21);
      back.rotation.x = isVipSeat ? 0.24 : 0.14;
      back.userData = { seat };
      seatGroup.add(back);

      const bolsterL = new THREE.Mesh(bolsterGeo, initBolster);
      bolsterL.position.set(isVipHall ? -0.28 : -0.23, 0.71, 0.18);
      bolsterL.rotation.x = isVipSeat ? 0.24 : 0.14;
      bolsterL.rotation.y = 0.18;
      bolsterL.userData = { seat };
      seatGroup.add(bolsterL);

      const bolsterR = new THREE.Mesh(bolsterGeo, initBolster);
      bolsterR.position.set(isVipHall ? 0.28 : 0.23, 0.71, 0.18);
      bolsterR.rotation.x = isVipSeat ? 0.24 : 0.14;
      bolsterR.rotation.y = -0.18;
      bolsterR.userData = { seat };
      seatGroup.add(bolsterR);

      const headrest = new THREE.Mesh(headrestGeo, initHead);
      headrest.position.set(0, isVipSeat ? 1.01 : 1.03, isVipSeat ? 0.27 : 0.24);
      headrest.rotation.x = isVipSeat ? 0.14 : 0.08;
      headrest.userData = { seat };
      seatGroup.add(headrest);

      if (isVipHall) {
        const footrest = new THREE.Mesh(footrestGeo, initMain);
        footrest.position.set(0, 0.26, -0.34);
        footrest.rotation.x = 0.38;
        seatGroup.add(footrest);

        const tablePost = new THREE.Mesh(tablePostGeo, metalMat);
        tablePost.position.set(0.36, 0.45, -0.18);
        seatGroup.add(tablePost);

        const tableTop = new THREE.Mesh(tableTopGeo, tableMat);
        tableTop.position.set(0.36, 0.64, -0.24);
        seatGroup.add(tableTop);
      }

      [-1, 1].forEach((side) => {
        const armX = side * (isVipHall ? 0.34 : 0.285);
        const arm = new THREE.Mesh(armGeo, armMat);
        arm.position.set(armX, 0.57, 0.02);
        seatGroup.add(arm);

        const support = new THREE.Mesh(armSupportGeo, metalMat);
        support.position.set(armX, 0.45, 0.06);
        seatGroup.add(support);
      });

      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.position.set(isVipHall ? 0.34 : 0.285, 0.59, -0.14);
      seatGroup.add(cup);

      const baseGlow = new THREE.Mesh(
        baseGlowGeo,
        new THREE.MeshBasicMaterial({ color: '#C5A16A', side: THREE.DoubleSide })
      );
      baseGlow.rotation.x = -Math.PI / 2;
      baseGlow.position.set(0, 0.02, 0);
      baseGlow.visible = false;
      seatGroup.add(baseGlow);

      scene.add(seatGroup);
      clickableMeshes.push(cushion, back, headrest, bolsterL, bolsterR);
      seatMeshesRef.current.set(seat.id, { cushion, back, headrest, bolsterL, bolsterR, baseGlow });

      seatWorldPosRef.current.set(seat.id, {
        seat,
        position: new THREE.Vector3(seatX, tierY, seatZ),
        eyePosition: new THREE.Vector3(seatX, tierY + 1.18, seatZ - 0.05),
      });
    });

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
      if (!webglContainer) return;
      const w = webglContainer.clientWidth;
      const h = webglContainer.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cssRenderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(webglContainer);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (lightingRef.current) {
        const targetAmb = lightsOffRef.current ? 0.06 : 0.30;
        const targetCeil = lightsOffRef.current ? 0.03 : 0.55;
        const targetEnv = lightsOffRef.current ? 0.07 : 0.25;
        if (Math.abs(targetAmb - lightingRef.current.ambient.intensity) > 0.002) {
          lightingRef.current.ambient.intensity += (targetAmb - lightingRef.current.ambient.intensity) * 0.1;
          lightingRef.current.ceiling.intensity += (targetCeil - lightingRef.current.ceiling.intensity) * 0.1;
          lightingRef.current.scene.environmentIntensity +=
            (targetEnv - lightingRef.current.scene.environmentIntensity) * 0.1;
        }
        lightingRef.current.sconces.color.set(lightsOffRef.current ? '#2e2214' : '#e8b976');
      }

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
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -hallWidth / 2 + 0.9, hallWidth / 2 - 0.9);
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.4, 7.6);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -0.5, backWallZ - 0.9);
        controls.target.x = THREE.MathUtils.clamp(controls.target.x, -hallWidth / 3, hallWidth / 3);
        controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.8, 5.5);
        controls.target.z = THREE.MathUtils.clamp(controls.target.z, screenZ, backWallZ - 2.0);
      }

      if (playingTrailerRef.current) {
        cssRenderer.render(cssScene, camera);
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
      pmrem.dispose();
      roomEnv.dispose();
      renderer.dispose();
    };
  }, [hall, movieTitle, movieBackdropUrl, seats, screenCenterY, screenZ]);

  useEffect(() => {
    seatMeshesRef.current.forEach((meshes, seatId) => {
      const isOccupied = occupiedSet.has(seatId);
      const isSelected = selectedIds.has(seatId);
      const isFocused = focusedSeatId === seatId;
      const seat = seatWorldPosRef.current.get(seatId)?.seat;
      const shared = meshes.cushion.userData.sharedMats;
      if (!shared) return;

      if (isOccupied) {
        meshes.cushion.material = shared.occ;
        meshes.back.material = shared.occ;
        meshes.headrest.material = shared.occ;
        meshes.bolsterL.material = shared.occ;
        meshes.bolsterR.material = shared.occ;
        meshes.baseGlow.visible = false;
      } else if (isSelected) {
        meshes.cushion.material = shared.selMain;
        meshes.back.material = shared.selMain;
        meshes.headrest.material = shared.selHead;
        meshes.bolsterL.material = shared.selBolster;
        meshes.bolsterR.material = shared.selBolster;
        meshes.baseGlow.visible = true;
      } else if (hall.id === 'vip-hall' || seat?.category === 'vip') {
        meshes.cushion.material = shared.vipMain;
        meshes.back.material = shared.vipMain;
        meshes.headrest.material = shared.vipHead;
        meshes.bolsterL.material = shared.vipBolster;
        meshes.bolsterR.material = shared.vipBolster;
        meshes.baseGlow.visible = isFocused;
      } else {
        meshes.cushion.material = shared.stdMain;
        meshes.back.material = shared.stdMain;
        meshes.headrest.material = shared.stdHead;
        meshes.bolsterL.material = shared.stdBolster;
        meshes.bolsterR.material = shared.stdBolster;
        meshes.baseGlow.visible = isFocused;
      }
    });
  }, [occupiedSet, selectedIds, focusedSeatId, hall.id]);

  const activeSeatId = focusedSeatId || selectedSeats[0]?.id || null;
  const activeMetrics = useMemo(() => {
    if (!activeSeatId) return null;
    const seatObj = seats.find((s) => s.id === activeSeatId);
    if (!seatObj) return null;

    const isVipHall = hall.id === 'vip-hall';
    const r = seatObj.rowIndex;
    const rowCount = hall.rowSeatCounts?.[r] ?? hall.seatsPerRow;
    const seatZ = 1.4 + r * hall.rowSpacingMeters;
    const dz = seatZ - screenZ;
    const dy = screenCenterY - (r * hall.tierRiseMeters + 1.18);
    const distance = Math.sqrt(dz * dz + dy * dy);

    const seatSpacingX = isVipHall ? 0.90 : 0.62;
    const totalWidth = (rowCount - 1) * seatSpacingX;
    const seatX = (seatObj.number - 1) * seatSpacingX - totalWidth / 2;

    const horizAngle = Math.round(Math.abs((Math.atan2(seatX, dz) * 180) / Math.PI));
    const idealDist = hall.screenWidthMeters * 0.95;
    const distPenalty = Math.min(22, Math.abs(distance - idealDist) * 2.4);
    const anglePenalty = Math.min(20, horizAngle * 0.65);
    const sightlineScore = Math.max(68, Math.round(100 - distPenalty - anglePenalty));

    return {
      seat: seatObj,
      distanceMeters: distance.toFixed(1),
      horizAngle,
      sightlineScore,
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
    <div className="relative z-0 isolate bg-[#050407] border border-[#2E282F] rounded-lg overflow-hidden cinema-3d-dark">
      <div className="relative w-full h-[390px] sm:h-[470px] lg:h-[540px] overflow-hidden">
        {/* CSS3D Video Layer (clipped strictly inside 3D viewport) */}
        <div
          ref={cssMountRef}
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ zIndex: 1 }}
        />
        {/* WebGL Auditorium Layer (with alpha cutout at cinema screen) */}
        <div
          ref={webglMountRef}
          style={{ touchAction: 'none', zIndex: 2 }}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />
      </div>

      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <div className="inline-flex items-center gap-2 bg-[#111013]/80 backdrop-blur-md border border-[#2E282F] rounded-full px-3 py-1 text-[11px] text-[#F5F0EB] pointer-events-auto truncate">
          <Eye className="w-3.5 h-3.5 text-[#C5A16A] shrink-0" />
          {activeMetrics ? (
            <span className="truncate">
              <strong>{activeMetrics.seat.row}-{activeMetrics.seat.number}</strong> · {activeMetrics.distanceMeters}m ·{' '}
              <span className="text-[#C5A16A] inline-flex items-center gap-0.5">
                <Sparkles className="w-3 h-3" /> {activeMetrics.sightlineScore}/100
              </span>
            </span>
          ) : (
            <span className="text-[#89848A] truncate">{t('tap_seat_hint')}</span>
          )}
        </div>

        {onReturnTo2D && (
          <button
            type="button"
            onClick={onReturnTo2D}
            className="lg:hidden pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111013]/85 border border-[#2E282F] text-[11px] text-[#F5F0EB]"
          >
            <MapIcon className="w-3 h-3 text-[#C5A16A]" />
            2D
          </button>
        )}
      </div>

      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex flex-col gap-2 pointer-events-none">
        {selectedSeats.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto">
            {selectedSeats.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleViewFromSeat(s.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 transition-colors ${
                  activeSeatId === s.id
                    ? 'bg-[#641E32] text-[#F5F0EB] border border-[#C5A16A]'
                    : 'bg-[#111013]/85 text-[#89848A] border border-[#2E282F]'
                }`}
              >
                {s.row}-{s.number}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pointer-events-auto bg-[#111013]/85 backdrop-blur-md border border-[#2E282F] rounded-md p-1.5">
          <div className="flex items-center gap-1.5">
            {activeMetrics && (
              <button
                type="button"
                onClick={() => handleViewFromSeat(activeMetrics.seat.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium border border-[#C5A16A]/35 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#C5A16A]" />
                <span>{viewMode === 'seat' ? t('btn_center_view') : t('btn_view_from_seat')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetCamera}
              aria-label={t('btn_reset_camera')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#191619] hover:bg-[#221E23] text-[#F5F0EB] text-xs border border-[#2E282F]"
              title={t('btn_reset_camera')}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C5A16A]" />
              <span className="hidden sm:inline">{t('btn_reset_camera')}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={playingTrailer ? t('btn_stop') : t('btn_trailer_short')}
              onClick={() => {
                setPlayingTrailer((p) => {
                  const next = !p;
                  if (next && !lightsOffRef.current) {
                    setLightsOff(true);
                    lightsOffRef.current = true;
                  }
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border transition-colors ${
                playingTrailer
                  ? 'bg-[#641E32] border-[#C5A16A] text-[#F5F0EB]'
                  : 'bg-[#191619] border-[#2E282F] text-[#C5A16A] hover:border-[#C5A16A]'
              }`}
            >
              {playingTrailer ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span className="hidden sm:inline">{playingTrailer ? t('btn_stop') : t('btn_trailer_short')}</span>
            </button>

            <button
              type="button"
              onClick={toggleCinemaLights}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs border transition-colors ${
                lightsOff
                  ? 'bg-[#C5A16A]/20 border-[#C5A16A] text-[#C5A16A]'
                  : 'bg-[#191619] border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
              }`}
            >
              {lightsOff ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{lightsOff ? t('btn_lights_on') : t('btn_dim_lights')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

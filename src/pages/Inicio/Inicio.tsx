import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Instances, Instance, Float, Stars, Sparkles, Text } from "@react-three/drei";
import { EffectComposer, Bloom, ChromaticAberration, Noise, Scanline, Glitch, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { MathUtils } from "three";
import s from "./Inicio.module.scss";

// --- CONFIGURACIÓN ---
const TOTAL_INSTANCES = 800; // Cantidad de "bloques" en el túnel
const TUNNEL_RADIUS = 10;
const TUNNEL_LENGTH = 100;

const LOG_MESSAGES = [
  "KERNEL_PANIC_OVERRIDE...",
  "MOUNTING_VIRTUAL_VOLUMES...",
  "INJECTING_NEURAL_SHADERS...",
  "BYPASSING_SECURITY_LAYER_9...",
  "OPTIMIZING_QUANTUM_FLUX...",
  "DECRYPTING_USER_BIOMETRICS...",
  "SYSTEM_READY_FOR_UPLINK"
];

// --- COMPONENTES 3D AVANZADOS ---

// 1. Túnel de Geometría Real (InstancedMesh) para máxima densidad
function TechTunnel({ speed, isWarping }: { speed: number; isWarping: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  
  // Datos estáticos para las instancias (posición y rotación aleatoria)
  const initialData = useMemo(() => {
    return Array.from({ length: TOTAL_INSTANCES }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const r = TUNNEL_RADIUS + (Math.random() * 5); // Grosor del muro
      const z = (Math.random() - 0.5) * TUNNEL_LENGTH;
      // Rotación para que los bloques apunten al centro
      const rotation = [0, 0, angle]; 
      const position = [Math.cos(angle) * r, Math.sin(angle) * r, z];
      // Escala aleatoria para variedad (estilo ciudad)
      const scale = [0.5 + Math.random(), 0.5 + Math.random(), 0.5 + Math.random() * 4];
      return { position, rotation, scale };
    });
  }, []);

  useFrame((state, dt) => {
    if (!ref.current) return;
    
    // Mover el contenedor entero para simular viaje
    const currentSpeed = isWarping ? 80 : speed;
    ref.current.position.z += dt * currentSpeed;

    // Efecto de rotación del túnel
    ref.current.rotation.z += dt * (isWarping ? 0.5 : 0.05);

    // Loop infinito: Resetear posición Z cuando avanza mucho
    if (ref.current.position.z > TUNNEL_LENGTH / 2) {
      ref.current.position.z = -TUNNEL_LENGTH / 2;
    }
  });

  return (
    <group ref={ref}>
      <Instances range={TOTAL_INSTANCES}>
        {/* Geometría: Cajas rectangulares (estilo servidores) */}
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
           color="#0a0a0a" 
            emissive="#00ff41"
            emissiveIntensity={0.5} // Brillo base
            roughness={0.2}
            metalness={0.8}
            wireframe={false}
        />
        
        {initialData.map((data, i) => (
          <Instance
            key={i}
            position={data.position as [number, number, number]}
            rotation={data.rotation as [number, number, number]}
            scale={data.scale as [number, number, number]}
          />
        ))}
      </Instances>
    </group>
  );
}

// 2. Núcleo de Energía Central (Rayo)
function EnergyCore({ progress }: { progress: number }) {
    const mesh = useRef<THREE.Mesh>(null!);
    
    useFrame((state) => {
        if(!mesh.current) return;
        // El núcleo pulsa con el tiempo
        const t = state.clock.getElapsedTime();
        mesh.current.scale.x = 0.5 + Math.sin(t * 10) * 0.1;
        mesh.current.scale.y = 0.5 + Math.cos(t * 10) * 0.1;
        // Rota violentamente al final
        mesh.current.rotation.z += 0.1 + (progress / 100); 
    });

    return (
        <mesh ref={mesh} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 100, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
        </mesh>
    );
}

// 3. Rig de Cámara (Movimiento y Temblor)
function CameraRig({ progress, isWarping }: { progress: number; isWarping: boolean }) {
    const { camera, mouse } = useThree();
    const vec = new THREE.Vector3();

    useFrame((state) => {
        // Intensidad del temblor basado en progreso (0 a 0.5)
        const shakeIntensity = isWarping ? 0.8 : (progress / 100) * 0.2;
        
        // Ruido aleatorio para el temblor
        const rx = (Math.random() - 0.5) * shakeIntensity;
        const ry = (Math.random() - 0.5) * shakeIntensity;

        // Parallax suave con el mouse + Temblor
        camera.position.x = MathUtils.lerp(camera.position.x, mouse.x * 2 + rx, 0.05);
        camera.position.y = MathUtils.lerp(camera.position.y, mouse.y * 2 + ry, 0.05);
        
        // Mirar siempre al centro (pero con offset del temblor)
        camera.lookAt(0, 0, 0);
    });
    return null;
}

// --- APP PRINCIPAL ---

export default function Inicio() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [isWarping, setIsWarping] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // --- LOGICA DE CARGA ---
  useEffect(() => {
    let interval: any;
    let logInterval: any;

    // Barra de progreso no lineal
    interval = setInterval(() => {
      setProgress((prev) => {
        // Acelera al final
        const speed = prev > 70 ? Math.random() * 5 : Math.random() * 2;
        const next = prev + speed;
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 60);

    // Logs tipo hacker
    let logIndex = 0;
    logInterval = setInterval(() => {
        if (logIndex < LOG_MESSAGES.length) {
            setLogs(prev => [...prev.slice(-4), LOG_MESSAGES[logIndex]]); 
            logIndex++;
        }
    }, 500);

    return () => { clearInterval(interval); clearInterval(logInterval); };
  }, []);

  // --- DETECCION FIN DE CARGA ---
  useEffect(() => {
      if (progress >= 100 && !isFinished) {
          setIsFinished(true);
          // Pequeña pausa dramática antes del warp
          setTimeout(startWarpSequence, 600);
      }
  }, [progress, isFinished]);

  const startWarpSequence = useCallback(() => {
      setIsWarping(true);
      setTimeout(() => {
          navigate("/Dashboard", { replace: true });
      }, 1200); // Duración del efecto warp
  }, [navigate]);

  // Key listener
  useEffect(() => {
    const h = (e: KeyboardEvent) => (e.key === "Enter") && startWarpSequence();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [startWarpSequence]);

  return (
    <div className={s.wrapper}>
      {/* --- ESCENA 3D --- */}
      <div className={s.scene}>
        <Canvas camera={{ position: [0, 0, 15], fov: 50 }} gl={{ antialias: false }}>
          {/* Fondo oscuro y niebla volumétrica */}
          <color attach="background" args={['#020202']} />
          <fogExp2 attach="fog" args={['#020202', 0.04]} />

          {/* Iluminación Dinámica */}
          <ambientLight intensity={0.2} />
          <pointLight position={[10, 10, 10]} intensity={4} color="#00f0ff" distance={50} />
          <pointLight position={[-10, -10, -10]} intensity={4} color="#ff0055" distance={50} />
          {/* Luz estroboscópica central */}
          <pointLight position={[0, 0, -20]} intensity={isWarping ? 20 : 2} color="#ffffff" />

          {/* Componentes de la Escena */}
          <CameraRig progress={progress} isWarping={isWarping} />
          <Stars radius={50} depth={50} count={3000} factor={6} saturation={0} fade speed={3} />
          
          <TechTunnel speed={progress * 0.3 + 10} isWarping={isWarping} />
          <EnergyCore progress={progress} />
          
          {/* Escombros flotantes */}
          <Float speed={5} rotationIntensity={2} floatIntensity={2}>
             <Sparkles count={150} scale={12} size={6} speed={0.4} opacity={0.6} color="#00f0ff" />
             <Sparkles count={150} scale={15} size={6} speed={0.4} opacity={0.6} color="#ff0055" />
          </Float>

          {/* POST-PROCESADO CINEMÁTICO */}
          <EffectComposer disableNormalPass>
            {/* Bloom muy intenso para el estilo Neon */}
            <Bloom luminanceThreshold={0.1} mipmapBlur intensity={1.5} radius={0.5} />
            
            {/* Aberración Cromática agresiva durante Warp */}
            <ChromaticAberration 
                offset={new THREE.Vector2(isWarping ? 0.05 : 0.002, isWarping ? 0.05 : 0.002)} 
                radialModulation={true}
                modulationOffset={0.5}
            />
            
            {/* Ruido de película */}
            <Noise opacity={0.15} />
            
            {/* Viñeta para centrar la vista */}
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
            
            {/* Scanlines sutiles en el render 3D también */}
            <Scanline density={1.5} opacity={0.1} />

            {/* Glitch al final */}
            <Glitch 
                active={isWarping || progress > 90} 
                ratio={0.85} 
                delay={new THREE.Vector2(0.1, 0.5)} 
                strength={new THREE.Vector2(0.2, 0.5)} 
                duration={new THREE.Vector2(0.1, 0.3)}
            />
          </EffectComposer>
        </Canvas>
      </div>

      {/* --- UI OVERLAY (Tu SCSS) --- */}
      <div className={s.uiOverlay}>
        <AnimatePresence>
          {!isWarping && (
            <motion.div 
              className={s.terminalContainer}
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 3, filter: "blur(20px)" }}
              transition={{ duration: 0.6, ease: "circOut" }}
            >
              {/* Header con efecto CSS Glitch */}
              <div className={s.glitchHeader} data-text="SYSTEM_OVERRIDE">
                SYSTEM_OVERRIDE
              </div>
              
              <div className={s.logWindow}>
                {logs.map((log, i) => (
                  <div key={i} className={s.logLine}>
                    {log}
                  </div>
                ))}
                {/* Cursor parpadeante */}
                <div className={s.logLine} style={{ animation: 'none' }}>
                    <span style={{color: '#00f0ff'}}>_</span>
                </div>
              </div>

              <div className={s.statusBar}>
                <div className={s.barTrack}>
                  <motion.div 
                    className={s.barFill} 
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "linear", duration: 0.05 }} // Respuesta instantánea
                  />
                </div>
                <div className={s.pct}>
                    {Math.floor(progress).toString().padStart(3, '0')}%
                </div>
              </div>

              <button onClick={startWarpSequence} className={s.skipBtn}>
                [ INITIALIZE ]
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- FLASH BLANCO DE TRANSICIÓN --- */}
      <AnimatePresence>
        {isWarping && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeIn" }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: '#000000ff',
                    zIndex: 200,
                    pointerEvents: 'none',
                    mixBlendMode: 'hard-light'
                }}
            />
        )}
      </AnimatePresence>
    </div>
  );
}
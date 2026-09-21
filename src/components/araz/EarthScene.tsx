import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Line, OrbitControls, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

import cloudsAsset from "@/assets/earth/earth-clouds-alpha.webp.asset.json";
import dayAsset from "@/assets/earth/earth-day.webp.asset.json";
import nightAsset from "@/assets/earth/earth-night.webp.asset.json";
import normalAsset from "@/assets/earth/earth-normal.webp.asset.json";
import specularAsset from "@/assets/earth/earth-specular.webp.asset.json";

type Marker = {
  label: string;
  latitude: number;
  longitude: number;
  position: [number, number, number];
};

function coordinateToPosition(latitude: number, longitude: number, radius = 2.04): [number, number, number] {
  const latitudeRadians = THREE.MathUtils.degToRad(latitude);
  const longitudeRadians = THREE.MathUtils.degToRad(longitude);
  return [
    radius * Math.cos(latitudeRadians) * Math.cos(longitudeRadians),
    radius * Math.sin(latitudeRadians),
    -radius * Math.cos(latitudeRadians) * Math.sin(longitudeRadians),
  ];
}

const markers: Marker[] = [
  { label: "Baku", latitude: 40.3833, longitude: 49.85, position: coordinateToPosition(40.3833, 49.85) },
  { label: "Ganja", latitude: 40.6879, longitude: 46.3723, position: coordinateToPosition(40.6879, 46.3723) },
  { label: "Nakhchivan", latitude: 39.2089, longitude: 45.4122, position: coordinateToPosition(39.2089, 45.4122) },
];

const storyCameraPoints: readonly [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3] = [
  new THREE.Vector3(1.05, 0, 6.2),
  new THREE.Vector3(0.55, 0.28, 4.5),
  new THREE.Vector3(-0.65, 0.48, 3.35),
  new THREE.Vector3(0.35, -0.05, 5.7),
];

const storyLookPoints: readonly [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3] = [
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0.2, 0.08, 0),
  new THREE.Vector3(0.55, 0.32, 0),
  new THREE.Vector3(0, 0, 0),
];

const storyRotationY: readonly [number, number, number, number] = [-0.6, -0.18, -1.34, -0.88];
const storyRotationX: readonly [number, number, number, number] = [0.08, 0.16, 0.22, 0.12];

function CameraRig({ scrollProgress }: { scrollProgress?: MutableRefObject<number> | undefined }) {
  const { camera } = useThree();
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const cameraTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const progress = THREE.MathUtils.clamp(scrollProgress?.current ?? 0, 0, 1);
    const scaled = progress * (storyCameraPoints.length - 1);
    const index = Math.min(Math.floor(scaled), storyCameraPoints.length - 2);
    const localProgress = THREE.MathUtils.smoothstep(scaled - index, 0, 1);
    const cameraFrom = storyCameraPoints[index];
    const cameraTo = storyCameraPoints[index + 1];
    const lookFrom = storyLookPoints[index];
    const lookTo = storyLookPoints[index + 1];
    if (!cameraFrom || !cameraTo || !lookFrom || !lookTo) return;
    cameraTarget.lerpVectors(cameraFrom, cameraTo, localProgress);
    lookTarget.lerpVectors(lookFrom, lookTo, localProgress);
    cameraTarget.x += state.pointer.x * 0.1;
    cameraTarget.y += state.pointer.y * 0.07;
    const damping = 1 - Math.exp(-4 * Math.min(delta, 0.05));
    camera.position.lerp(cameraTarget, damping);
    camera.lookAt(lookTarget);
  });

  return null;
}

const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const earthFragmentShader = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uNormalMap;
  uniform sampler2D uSpecularMap;
  uniform vec3 uSunDirection;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 day = texture2D(uDayMap, vUv).rgb;
    vec3 nightLights = texture2D(uNightMap, vUv).rgb;
    vec3 normalDetail = texture2D(uNormalMap, vUv).rgb * 2.0 - 1.0;
    float oceanMask = texture2D(uSpecularMap, vUv).r;
    vec3 detailedNormal = normalize(normal + normalDetail * 0.085);
    float sunlight = dot(detailedNormal, normalize(uSunDirection));
    float dayMix = smoothstep(-0.13, 0.2, sunlight);
    float directLight = 0.62 + max(sunlight, 0.0) * 0.55;
    vec3 night = day * vec3(0.012, 0.022, 0.05) + nightLights * vec3(1.42, 0.88, 0.48) * 1.8;
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    vec3 reflectedSun = reflect(-normalize(uSunDirection), detailedNormal);
    float oceanGlint = pow(max(dot(reflectedSun, viewDirection), 0.0), 46.0) * oceanMask * dayMix;
    float twilight = exp(-abs(sunlight) * 25.0);
    vec3 color = mix(night, day * directLight, dayMix);
    color += vec3(0.52, 0.25, 0.08) * twilight * 0.13;
    color += vec3(0.75, 0.9, 1.0) * oceanGlint * 0.34;
    float fresnel = pow(1.0 - max(dot(viewDirection, normal), 0.0), 4.2);
    color += vec3(0.025, 0.17, 0.32) * fresnel * (0.35 + 0.04 * sin(uTime * 0.18));
    gl_FragColor = vec4(color, 1.0);
  }
`;

const cloudFragmentShader = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDirection;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  void main() {
    vec2 movingUv = vec2(fract(vUv.x + uTime * 0.0012), vUv.y);
    vec4 cloudSample = texture2D(uCloudMap, movingUv);
    float cloud = smoothstep(0.02, 0.82, cloudSample.a);
    float light = smoothstep(-0.18, 0.42, dot(normalize(vWorldNormal), normalize(uSunDirection)));
    vec3 cloudColor = mix(vec3(0.16, 0.2, 0.27), vec3(0.94, 0.98, 1.0), light);
    gl_FragColor = vec4(cloudColor, cloud * uOpacity * mix(0.18, 0.78, light));
  }
`;

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDirection;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  void main() {
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    float rim = pow(1.0 - max(dot(viewDirection, vNormal), 0.0), 2.7);
    float solarEdge = smoothstep(-0.35, 0.6, dot(vNormal, normalize(uSunDirection)));
    vec3 nightBlue = vec3(0.02, 0.2, 0.5);
    vec3 sunrise = vec3(0.36, 0.72, 1.0);
    vec3 color = mix(nightBlue, sunrise, solarEdge);
    gl_FragColor = vec4(color, rim * mix(0.22, 0.62, solarEdge));
  }
`;

function MarkerPulse({ marker, active, onSelect }: { marker: Marker; active: boolean; onSelect?: ((label: string) => void) | undefined }) {
  const pulse = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!pulse.current) return;
    const phase = (clock.elapsedTime * 0.7) % 1;
    const scale = 1 + phase * 2.4;
    pulse.current.scale.setScalar(scale);
    const material = pulse.current.material;
    if (material instanceof THREE.MeshBasicMaterial) material.opacity = (1 - phase) * (active ? 0.72 : 0.3);
  });
  return (
    <Billboard position={marker.position}>
      <mesh onClick={(event) => { event.stopPropagation(); onSelect?.(marker.label); }}>
        <sphereGeometry args={[active ? 0.022 : 0.016, 14, 14]} />
        <meshBasicMaterial color={active ? "#c9f7ff" : "#7de8ff"} />
      </mesh>
      <mesh><ringGeometry args={[0.032, 0.038, 24]} /><meshBasicMaterial color="#7de8ff" transparent opacity={active ? 0.95 : 0.55} side={THREE.DoubleSide} /></mesh>
      <mesh ref={pulse}><ringGeometry args={[0.04, 0.046, 28]} /><meshBasicMaterial color="#7de8ff" transparent opacity={0.5} side={THREE.DoubleSide} /></mesh>
    </Billboard>
  );
}

function Globe({ interactive, onSelect, selectedArea, scrollProgress }: { interactive: boolean; onSelect?: ((label: string) => void) | undefined; selectedArea?: string | undefined; scrollProgress?: MutableRefObject<number> | undefined }) {
  const globe = useRef<THREE.Group>(null);
  const earthMaterial = useRef<THREE.ShaderMaterial>(null);
  const cloudMaterial = useRef<THREE.ShaderMaterial>(null);
  const atmosphereMaterial = useRef<THREE.ShaderMaterial>(null);
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    return {
      day: loader.load(dayAsset.url),
      night: loader.load(nightAsset.url),
      clouds: loader.load(cloudsAsset.url),
      normal: loader.load(normalAsset.url),
      specular: loader.load(specularAsset.url),
    };
  }, []);
  const uniforms = useMemo(() => ({
    uDayMap: { value: textures.day },
    uNightMap: { value: textures.night },
    uNormalMap: { value: textures.normal },
    uSpecularMap: { value: textures.specular },
    uSunDirection: { value: new THREE.Vector3(-1.8, 0.7, 2.4).normalize() },
    uTime: { value: 0 },
  }), [textures]);
  const cloudUniforms = useMemo(() => ({
    uCloudMap: { value: textures.clouds },
    uSunDirection: { value: new THREE.Vector3(-1.8, 0.7, 2.4).normalize() },
    uTime: { value: 0 },
    uOpacity: { value: 0.72 },
  }), [textures]);
  const atmosphereUniforms = useMemo(() => ({
    uSunDirection: { value: new THREE.Vector3(-1.8, 0.7, 2.4).normalize() },
  }), []);

  useEffect(() => {
    textures.day.colorSpace = THREE.SRGBColorSpace;
    textures.night.colorSpace = THREE.SRGBColorSpace;
    textures.clouds.colorSpace = THREE.SRGBColorSpace;
    Object.values(textures).forEach((texture) => {
      texture.anisotropy = 8;
      texture.wrapS = THREE.RepeatWrapping;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
    });
    return () => Object.values(textures).forEach((texture) => texture.dispose());
  }, [textures]);

  useFrame(({ clock }, rawDelta) => {
    const progress = scrollProgress?.current ?? 0;
    if (earthMaterial.current) {
      const timeUniform = earthMaterial.current.uniforms["uTime"];
      const sunUniform = earthMaterial.current.uniforms["uSunDirection"];
      if (!timeUniform || !sunUniform) return;
      timeUniform.value = clock.elapsedTime;
       const solarAngle = -0.55 + progress * Math.PI * 1.35;
       sunUniform.value.set(Math.cos(solarAngle), 0.28 + Math.sin(progress * Math.PI) * 0.35, Math.sin(solarAngle)).normalize();
      const cloudSun = cloudMaterial.current?.uniforms["uSunDirection"];
      const atmosphereSun = atmosphereMaterial.current?.uniforms["uSunDirection"];
      if (cloudSun) cloudSun.value.copy(sunUniform.value);
      if (atmosphereSun) atmosphereSun.value.copy(sunUniform.value);
    }
    if (cloudMaterial.current) {
      const timeUniform = cloudMaterial.current.uniforms["uTime"];
      const opacityUniform = cloudMaterial.current.uniforms["uOpacity"];
      if (!timeUniform || !opacityUniform) return;
      timeUniform.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : clock.elapsedTime;
      opacityUniform.value = 0.5 + Math.sin(progress * Math.PI) * 0.28;
    }
    if (!globe.current || interactive || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scaled = THREE.MathUtils.clamp(progress, 0, 1) * (storyRotationY.length - 1);
    const index = Math.min(Math.floor(scaled), storyRotationY.length - 2);
    const localProgress = THREE.MathUtils.smoothstep(scaled - index, 0, 1);
    const rotationFromY = storyRotationY[index];
    const rotationToY = storyRotationY[index + 1];
    const rotationFromX = storyRotationX[index];
    const rotationToX = storyRotationX[index + 1];
    if (rotationFromY === undefined || rotationToY === undefined || rotationFromX === undefined || rotationToX === undefined) return;
    const targetY = THREE.MathUtils.lerp(rotationFromY, rotationToY, localProgress);
    const targetX = THREE.MathUtils.lerp(rotationFromX, rotationToX, localProgress);
    const damping = 1 - Math.exp(-5 * Math.min(rawDelta, 0.05));
    globe.current.rotation.y += (targetY - globe.current.rotation.y) * damping;
    globe.current.rotation.x += (targetX - globe.current.rotation.x) * damping;
  });

  const orbit = useMemo(() => {
    const points: [number, number, number][] = [];
    for (let i = 0; i <= 128; i += 1) {
      const angle = (i / 128) * Math.PI * 2;
      points.push([Math.cos(angle) * 2.48, Math.sin(angle) * 0.72, Math.sin(angle) * 2.35]);
    }
    return points;
  }, []);

  return (
    <group ref={globe} rotation={[0.08, interactive ? -1.12 : -0.6, -0.06]}>
      <mesh>
        <sphereGeometry args={[2, 96, 96]} />
        <shaderMaterial ref={earthMaterial} uniforms={uniforms} vertexShader={earthVertexShader} fragmentShader={earthFragmentShader} />
      </mesh>
      <mesh scale={1.008} rotation-y={0.08}>
        <sphereGeometry args={[2, 96, 96]} />
        <shaderMaterial ref={cloudMaterial} uniforms={cloudUniforms} vertexShader={earthVertexShader} fragmentShader={cloudFragmentShader} transparent depthWrite={false} />
      </mesh>
      <mesh scale={1.045}>
        <sphereGeometry args={[2, 96, 96]} />
        <shaderMaterial ref={atmosphereMaterial} uniforms={atmosphereUniforms} vertexShader={atmosphereVertexShader} fragmentShader={atmosphereFragmentShader} transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <Line points={orbit} color="#42dbff" transparent opacity={0.28} lineWidth={0.55} />
      {interactive && markers.map((marker) => <MarkerPulse key={marker.label} marker={marker} active={selectedArea === marker.label} onSelect={onSelect} />)}
    </group>
  );
}

export default function EarthScene({
  interactive = false,
  onSelect,
  selectedArea,
  scrollProgress,
}: {
  interactive?: boolean;
  onSelect?: ((label: string) => void) | undefined;
  selectedArea?: string | undefined;
  scrollProgress?: MutableRefObject<number> | undefined;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: interactive ? [0, 0, 6.6] : [1.05, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.34} color="#7ca5d8" />
      <directionalLight position={[-4, 3, 5]} intensity={3.2} color="#dceeff" />
      <pointLight position={[3, -2, 3]} intensity={0.7} color="#1576c9" />
      <Stars radius={70} depth={35} count={1100} factor={2} saturation={0} fade speed={0.2} />
      <Globe interactive={interactive} onSelect={onSelect} selectedArea={selectedArea} scrollProgress={scrollProgress} />
      {interactive ? (
        <OrbitControls enablePan={false} enableZoom minDistance={5.2} maxDistance={8.2} autoRotate autoRotateSpeed={0.22} />
      ) : (
        <CameraRig scrollProgress={scrollProgress} />
      )}
    </Canvas>
  );
}
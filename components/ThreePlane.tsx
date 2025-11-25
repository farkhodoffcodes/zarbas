import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { Float } from '@react-three/drei';

// A procedural low-poly plane to ensure it works without external assets
export const ThreePlane = () => {
  const groupRef = useRef<any>(null);
  const propellerRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (propellerRef.current) {
      propellerRef.current.rotation.z += delta * 15; // Spin propeller
    }
    
    if(groupRef.current) {
        // Gentle sway
        groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
        groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.05;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <group ref={groupRef} scale={[1.5, 1.5, 1.5]} rotation={[0, -Math.PI / 2, 0]}>
        
        {/* Fuselage */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.6, 4, 8, 16]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Cockpit Window */}
        <mesh position={[0.3, 0.3, 1.2]}>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.9} />
        </mesh>

        {/* Wings */}
        <mesh position={[0, -0.1, 0.5]}>
          <boxGeometry args={[5, 0.1, 1.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Tail Vertical */}
        <mesh position={[0, 0.8, -1.6]}>
            <boxGeometry args={[0.1, 1.2, 0.8]} />
            <meshStandardMaterial color="#3b82f6" />
        </mesh>
        
        {/* Tail Horizontal */}
        <mesh position={[0, 0.2, -1.6]}>
            <boxGeometry args={[2, 0.1, 0.6]} />
            <meshStandardMaterial color="#cbd5e1" />
        </mesh>

        {/* Engines */}
        <group position={[1.2, -0.3, 0.8]}>
             <mesh rotation={[Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.25, 0.2, 0.8, 16]} />
                <meshStandardMaterial color="#64748b" />
             </mesh>
        </group>
        <group position={[-1.2, -0.3, 0.8]}>
             <mesh rotation={[Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.25, 0.2, 0.8, 16]} />
                <meshStandardMaterial color="#64748b" />
             </mesh>
        </group>

        {/* Propeller (Visual Logic: Turboprop style for aesthetics) */}
        <mesh ref={propellerRef} position={[0, 0, 2.1]}>
           <boxGeometry args={[2.2, 0.05, 0.05]} />
           <meshStandardMaterial color="#333" />
        </mesh>
        <mesh position={[0, 0, 2.1]}>
            <sphereGeometry args={[0.1]} />
            <meshStandardMaterial color="#333" />
        </mesh>

      </group>
    </Float>
  );
};

import React, { useEffect, useRef, memo, useCallback } from 'react';
import { GalaxyMode } from '../types';

// --- Configuration ---
const STAR_COUNT = 2500;
const INTERACTIVE_STAR_COUNT = 20; 
const ROTATION_SPEED = 0.0001; 
const FOV = 800;
const SHOOTING_STAR_CHANCE = 0.002;

interface Star3D {
  x: number;
  y: number;
  z: number;
  baseSize: number;
  twinkleOffset: number;
  twinkleSpeed: number;
  brightness: number;
}

interface InteractiveStar3D extends Star3D {
  id: number;
  radius: number; 
  opacity: number; 
  currentOpacity: number;
  screenX?: number; 
  screenY?: number;
  scale?: number;
  isSuggestion?: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
}

interface StarFieldProps {
  onStarClick?: (x: number, y: number, isSuggestion: boolean, starId: number) => void;
  onBackgroundClick?: () => void;
  mode?: GalaxyMode;
  showInteractiveStars?: boolean;
}

const StarField: React.FC<StarFieldProps> = memo(({ 
  onStarClick, 
  onBackgroundClick, 
  mode,
  showInteractiveStars = true 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  const showInteractiveStarsRef = useRef(showInteractiveStars);

  // Update ref when prop changes
  useEffect(() => {
    showInteractiveStarsRef.current = showInteractiveStars;
  }, [showInteractiveStars]);
  
  // Helper to generate stars
  const generateInteractiveStars = useCallback((galaxyRadius: number) => {
    const newStars: InteractiveStar3D[] = [];
    for (let i = 0; i < INTERACTIVE_STAR_COUNT; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1) * 0.7; 
      const r = (galaxyRadius * 0.4) * Math.pow(Math.random(), 0.5) + 300;
      
      // First 5 stars are always suggestions
      const isSuggestion = i < 5;

      newStars.push({
        id: i,
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta) - 200, 
        z: r * Math.cos(phi),
        baseSize: 0,
        radius: 18 + Math.random() * 18, // Larger stars: 18-36px
        opacity: 0.8 + Math.random() * 0.2,
        currentOpacity: 0, 
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        brightness: 1,
        isSuggestion
      });
    }
    return newStars;
  }, []);

  const stateRef = useRef({
    stars: [] as Star3D[],
    interactiveStars: [] as InteractiveStar3D[],
    shootingStars: [] as ShootingStar[],
    rotationAngle: 0,
    dragRotationY: 0,
    dragRotationX: 0,
    targetDragRotationY: 0,
    targetDragRotationX: 0,
    isAnimating: false,
    isModeTransition: false,
    transitionProgress: 0, 
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    lastMouseX: 0,
    lastMouseY: 0,
    width: 0,
    height: 0,
    mouseMoved: false
  });

  // Initialize interactive stars immediately for rendering buttons
  if (stateRef.current.interactiveStars.length === 0) {
    stateRef.current.interactiveStars = generateInteractiveStars(2000);
    stateRef.current.interactiveStars.forEach(s => s.currentOpacity = s.opacity);
  }

  // Handle background click on canvas
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // Only trigger if NOT dragging
    const dragDist = Math.sqrt(
      Math.pow(e.clientX - stateRef.current.dragStartX, 2) + 
      Math.pow(e.clientY - stateRef.current.dragStartY, 2)
    );
    if (dragDist > 10) return;

    if (onBackgroundClick) {
      onBackgroundClick();
    }
  }, [onBackgroundClick]);

  useEffect(() => {
    if (mode !== modeRef.current) {
      modeRef.current = mode;
      stateRef.current.targetDragRotationY = stateRef.current.dragRotationY + (Math.PI * 0.8);
      stateRef.current.targetDragRotationX = 0; 
      stateRef.current.isAnimating = true;
      stateRef.current.isModeTransition = true;
      stateRef.current.transitionProgress = 0;
    }
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      stateRef.current.width = window.innerWidth;
      stateRef.current.height = window.innerHeight;
      canvas.width = stateRef.current.width;
      canvas.height = stateRef.current.height;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const galaxyRadius = 2000;

    // Initialize Background Stars
    if (stateRef.current.stars.length === 0) {
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
        const r = galaxyRadius * Math.pow(Math.random(), 0.5);
        stateRef.current.stars.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
          baseSize: Math.random() * 1.2 + 0.3,
        twinkleOffset: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          brightness: Math.random() * 0.5 + 0.5,
        });
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.isAnimating = false; 
      stateRef.current.isModeTransition = false; 
      stateRef.current.mouseMoved = false;
      stateRef.current.dragStartX = e.clientX;
      stateRef.current.dragStartY = e.clientY;
      stateRef.current.lastMouseX = e.clientX;
      stateRef.current.lastMouseY = e.clientY;
      if (containerRef.current) containerRef.current.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!stateRef.current.isDragging) return;
      const deltaX = e.clientX - stateRef.current.lastMouseX;
      const deltaY = e.clientY - stateRef.current.lastMouseY;
      
      if (Math.abs(e.clientX - stateRef.current.dragStartX) > 5 || 
          Math.abs(e.clientY - stateRef.current.dragStartY) > 5) {
        stateRef.current.mouseMoved = true;
      }

      stateRef.current.dragRotationY += deltaX * 0.002;
      stateRef.current.dragRotationX += deltaY * 0.002;
      
      stateRef.current.targetDragRotationY = stateRef.current.dragRotationY;
      stateRef.current.targetDragRotationX = stateRef.current.dragRotationX;
      
      stateRef.current.lastMouseX = e.clientX;
      stateRef.current.lastMouseY = e.clientY;
    };

    const handleMouseUp = () => {
      stateRef.current.isDragging = false;
      if (containerRef.current) containerRef.current.style.cursor = 'grab';
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    if (containerRef.current) containerRef.current.style.cursor = 'grab';

    let animationId: number;
    const animate = (time: number) => {
      const { width, height, stars, interactiveStars, shootingStars } = stateRef.current;
      
      // Animation Logic
      if (stateRef.current.isAnimating) {
        const lerp = stateRef.current.isModeTransition ? 0.03 : 0.05;
        stateRef.current.dragRotationY += (stateRef.current.targetDragRotationY - stateRef.current.dragRotationY) * lerp;
        stateRef.current.dragRotationX += (stateRef.current.targetDragRotationX - stateRef.current.dragRotationX) * lerp;
        
        if (stateRef.current.isModeTransition) {
          stateRef.current.transitionProgress += 0.02; 
          
          if (stateRef.current.transitionProgress < 0.5) {
            interactiveStars.forEach(s => {
              s.currentOpacity *= 0.8; 
            });
          } else if (stateRef.current.transitionProgress >= 0.5 && stateRef.current.transitionProgress < 0.55) {
            if (interactiveStars[0]?.currentOpacity < 0.05) {
               const newSet = generateInteractiveStars(galaxyRadius);
               for(let i=0; i<interactiveStars.length; i++) {
                  const s = interactiveStars[i];
                  const theta = Math.random() * 2 * Math.PI;
                  const phi = Math.acos(2 * Math.random() - 1) * 0.7;
                  const r = (galaxyRadius * 0.4) * Math.pow(Math.random(), 0.5) + 300;
                  
                  s.x = r * Math.sin(phi) * Math.cos(theta);
                  s.y = r * Math.sin(phi) * Math.sin(theta) - 200;
                  s.z = r * Math.cos(phi);
                  s.currentOpacity = 0; 
                  s.isSuggestion = newSet[i].isSuggestion;
               }
            }
          } else {
            interactiveStars.forEach(s => {
              s.currentOpacity += (s.opacity - s.currentOpacity) * 0.05;
            });
          }
        }

        if (Math.abs(stateRef.current.targetDragRotationY - stateRef.current.dragRotationY) < 0.001 &&
            Math.abs(stateRef.current.targetDragRotationX - stateRef.current.dragRotationX) < 0.001) {
          stateRef.current.isAnimating = false;
          stateRef.current.isModeTransition = false;
        }
      } else if (!stateRef.current.isDragging) {
         stateRef.current.rotationAngle += ROTATION_SPEED;
      }
      
      const totalRotY = stateRef.current.rotationAngle + stateRef.current.dragRotationY;
      const totalRotX = 0.1 + stateRef.current.dragRotationX;

      const cosRotY = Math.cos(totalRotY);
      const sinRotY = Math.sin(totalRotY);
      const cosRotX = Math.cos(totalRotX);
      const sinRotX = Math.sin(totalRotX);

      const project = (x: number, y: number, z: number) => {
        let x1 = x * cosRotY - z * sinRotY;
        let z1 = z * cosRotY + x * sinRotY;
        let y1 = y * cosRotX - z1 * sinRotX;
        let z2 = z1 * cosRotX + y * sinRotX;

        const zTranslated = z2 + 1000;
        if (zTranslated <= 0) return null;

        const scale = FOV / zTranslated;
        const x2D = x1 * scale + cx;
        const y2D = y1 * scale + cy;

        return { x: x2D, y: y2D, scale };
      };

      // 1. Clear
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#02040a');
      gradient.addColorStop(1, '#0b1021');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const BOTTOM_THRESHOLD = height - 160;

      // 2. Background Stars
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const p = project(star.x, star.y, star.z);
        if (!p) continue;
        if (p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10) continue;

        let alphaMod = 1;
        if (p.y > BOTTOM_THRESHOLD) {
           alphaMod = Math.max(0, 1 - (p.y - BOTTOM_THRESHOLD) / 50);
        }
        if (alphaMod <= 0) continue;

        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        const alpha = star.brightness * (0.7 + 0.3 * twinkle) * alphaMod;
        const fog = Math.min(1, p.scale * 1.5);

        ctx.globalAlpha = alpha * fog;
        ctx.beginPath();
        ctx.arc(p.x, p.y, star.baseSize * p.scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Interactive Stars - Sync with DOM Elements
      const INPUT_SAFE_ZONE_Y = height * 0.7;

      for (const star of interactiveStars) {
        // Find corresponding DOM element
        const btn = document.getElementById(`star-btn-${star.id}`);
        
        // Hide all if showInteractiveStars is false
        if (!showInteractiveStarsRef.current) {
           if (btn) btn.style.display = 'none';
           continue;
        }

        const p = project(star.x, star.y, star.z);
        
        if (p && star.currentOpacity > 0.05 && p.y <= INPUT_SAFE_ZONE_Y) {
          const { x: screenX, y: screenY, scale } = p;
          const r = star.radius * scale;
          
          // Draw Glow & Core on Canvas
          let glowStart = 'rgba(186, 230, 253, 0.3)';
          let glowMid = 'rgba(139, 92, 246, 0.1)';
          let shadowColor = '#BAE6FD';
          let coreColor = '#FFFFFF';

          if (star.isSuggestion) {
            glowStart = 'rgba(253, 224, 71, 0.3)';
            glowMid = 'rgba(234, 179, 8, 0.1)';
            shadowColor = '#FDE047';
            coreColor = '#FEF9C3';
          }

          const glowGrad = ctx.createRadialGradient(screenX, screenY, r * 0.2, screenX, screenY, r * 2.0);
          glowGrad.addColorStop(0, glowStart);
          glowGrad.addColorStop(0.5, glowMid);
          glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
          
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(screenX, screenY, r * 2.0, 0, Math.PI * 2);
          ctx.fill();

          const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
          const opacity = star.currentOpacity * (0.9 + 0.1 * twinkle); 

          ctx.globalAlpha = opacity;
          ctx.shadowBlur = 15 * scale;
          ctx.shadowColor = shadowColor;
          ctx.fillStyle = coreColor;
          ctx.beginPath();
          ctx.arc(screenX, screenY, r * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;

          // Update DOM Element Position & Visibility
          if (btn) {
            btn.style.display = 'block';
            // Fix offset: Set left/top to coordinates, and transform to center
            btn.style.left = `${screenX}px`;
            btn.style.top = `${screenY}px`;
            btn.style.transform = `translate(-50%, -50%)`;
            
            const size = Math.max(50, r * 4); // Larger hit area
            btn.style.width = `${size}px`;
            btn.style.height = `${size}px`;
            btn.style.opacity = '0'; // Fully transparent overlay
          }
        } else {
          // Hide DOM element
          if (btn) {
            btn.style.display = 'none';
          }
        }
      }

      // 4. Shooting Stars
      if (Math.random() < SHOOTING_STAR_CHANCE) {
        shootingStars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.4,
          vx: (Math.random() - 0.5) * 5 + 5,
          vy: Math.random() * 2 + 1,
          length: Math.random() * 100 + 50,
          life: 1.0,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.015;

        if (s.life <= 0 || s.x > width + 200 || s.y > height + 200) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = s.x - s.vx * (s.length / 10);
        const tailY = s.y - s.vy * (s.length / 10);
        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, `rgba(200, 230, 255, ${s.life})`);
        grad.addColorStop(1, `rgba(255, 255, 255, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [generateInteractiveStars]); 

  // Direct DOM Overlay for Clickability
  return (
    <div ref={containerRef} className="fixed top-0 left-0 w-full h-full z-[1]">
      <canvas 
        ref={canvasRef} 
        onClick={handleCanvasClick}
        className="absolute inset-0 w-full h-full -z-10 pointer-events-auto" 
      />
      {/* Invisible Clickable Overlay */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-10">
        {stateRef.current.interactiveStars.map(star => (
          // Only render clickable buttons for suggestion stars (yellow)
          star.isSuggestion ? (
            <button
              key={star.id}
              id={`star-btn-${star.id}`}
              className="absolute rounded-full cursor-pointer pointer-events-auto hover:bg-white/10 transition-colors"
              style={{ 
                display: 'none', // Controlled by animation loop
                left: 0,
                top: 0,
                // Transform handled by loop
              }}
              onClick={(e) => {
                e.stopPropagation(); // Stop background click
                // Centering logic
                const targetY = Math.atan2(star.x, star.z);
                const zNew = Math.sqrt(star.x * star.x + star.z * star.z);
                const targetX = -Math.atan2(star.y, zNew);

                const currentAuto = stateRef.current.rotationAngle;
                let diffY = targetY - (currentAuto + stateRef.current.dragRotationY);
                while (diffY > Math.PI) diffY -= Math.PI * 2;
                while (diffY < -Math.PI) diffY += Math.PI * 2;
                
                let diffX = targetX - (0.1 + stateRef.current.dragRotationX);
                
                stateRef.current.targetDragRotationY = stateRef.current.dragRotationY + diffY;
                stateRef.current.targetDragRotationX = stateRef.current.dragRotationX + diffX;
                stateRef.current.isAnimating = true;

                if (onStarClick) {
                  // Delay showing card to allow animation to play out (centering the star)
                  setTimeout(() => {
                    onStarClick(e.clientX, e.clientY, !!star.isSuggestion, star.id);
                  }, 600); // 600ms delay
                }
              }}
            />
          ) : null
        ))}
      </div>
    </div>
  );
});

export default StarField;

import React, { useEffect, useRef, useCallback } from 'react';
import Modal from './Modal';
import '../styles/modals.css';

function ModalVista3D({ product, isOpen, onClose }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const rotXRef = useRef(0.4);
  const rotYRef = useRef(0.6);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });

  const getColors = useCallback(() => {
    const colorMap = {
      'Leche en Polvo': ['#f5f0e8', '#e8dcc4', '#d4c4a8'],
      'Sardina enlatada': ['#8b6347', '#a07050', '#6a4030'],
      'Aceite Vegetal': ['#d4a800', '#e8c000', '#b08800'],
      'Avena en Hojuelas': ['#c8a870', '#d4b880', '#b09060'],
      'Arroz Blanco': ['#f0f0e8', '#e0e0d0', '#c8c8b8'],
      'Harina de Trigo': ['#d4b89c', '#c4a88c', '#b49880'],
      'Frijoles Negros': ['#2a2018', '#3a3028', '#1a1008'],
      'Maíz en Grano': ['#e8c840', '#d4b430', '#c0a020'],
      'Azúcar Refinada': ['#f0ece0', '#e4e0d4', '#d4d0c4'],
      'Sal Yodada': ['#c8d8e8', '#b8c8d8', '#a8b8c8'],
    };
    return product ? (colorMap[product.name] || ['#c0392b', '#a0302a', '#e05040']) : ['#c0392b', '#a0302a', '#e05040'];
  }, [product]);

  const draw3D = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const size = 80;
    const cx2 = W / 2;
    const cy2 = H / 2;
    const colors = getColors();

    ctx.clearRect(0, 0, W, H);

    // Rotación
    const rot = ([x, y, z]) => {
      const ry = rotYRef.current;
      const rx = rotXRef.current;
      let nx = x * Math.cos(ry) - z * Math.sin(ry);
      let nz = x * Math.sin(ry) + z * Math.cos(ry);
      let ny = y * Math.cos(rx) - nz * Math.sin(rx);
      nz = y * Math.sin(rx) + nz * Math.cos(rx);
      return [nx, ny, nz];
    };

    const proj = ([x, y, z]) => {
      const d = 500;
      const f = d / (d + z + 200);
      return [cx2 + x * f, cy2 + y * f];
    };

    const verts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]
      .map(v => v.map(x => x * size));
    const rv = verts.map(rot);
    const pv = rv.map(proj);
    
    const faces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
    const faceColors = [colors[0], colors[1], colors[2], colors[1], colors[0], colors[2]];

    // Ordenar por profundidad
    const sorted = faces
      .map((f, i) => ({ f, i, z: f.reduce((s, v) => s + rv[v][2], 0) / 4 }))
      .sort((a, b) => b.z - a.z);

    sorted.forEach(({ f: face, i }) => {
      ctx.beginPath();
      pv[face[0]] && ctx.moveTo(...pv[face[0]]);
      face.slice(1).forEach(v => pv[v] && ctx.lineTo(...pv[v]));
      ctx.closePath();
      ctx.fillStyle = faceColors[i];
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Inercia
    if (!draggingRef.current) {
      velRef.current.x *= 0.95;
      velRef.current.y *= 0.95;
      rotXRef.current += velRef.current.x;
      rotYRef.current += velRef.current.y;
    }

    animationRef.current = requestAnimationFrame(draw3D);
  }, [getColors]);

  const handleMouseDown = useCallback((e) => {
    draggingRef.current = true;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    velRef.current = { x: 0, y: 0 };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!draggingRef.current) return;
    velRef.current.y = (e.clientX - lastPosRef.current.x) * 0.01;
    velRef.current.x = (e.clientY - lastPosRef.current.y) * 0.01;
    rotYRef.current += velRef.current.y;
    rotXRef.current += velRef.current.x;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseUp = useCallback(() => {
    draggingRef.current = false;
  }, []);

  const handleTouchStart = useCallback((e) => {
    draggingRef.current = true;
    lastPosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    velRef.current = { x: 0, y: 0 };
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!draggingRef.current) return;
    e.preventDefault();
    velRef.current.y = (e.touches[0].clientX - lastPosRef.current.x) * 0.01;
    velRef.current.x = (e.touches[0].clientY - lastPosRef.current.y) * 0.01;
    rotYRef.current += velRef.current.y;
    rotXRef.current += velRef.current.x;
    lastPosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  const handleTouchEnd = useCallback(() => {
    draggingRef.current = false;
  }, []);

  useEffect(() => {
    if (isOpen) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.addEventListener('mousedown', handleMouseDown);
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseup', handleMouseUp);
      canvas.addEventListener('mouseleave', handleMouseUp);
      canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
      canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
      canvas.addEventListener('touchend', handleTouchEnd);

      animationRef.current = requestAnimationFrame(draw3D);

      return () => {
        canvas.removeEventListener('mousedown', handleMouseDown);
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseup', handleMouseUp);
        canvas.removeEventListener('mouseleave', handleMouseUp);
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
        cancelAnimationFrame(animationRef.current);
      };
    }
  }, [isOpen, draw3D, handleMouseDown, handleMouseMove, handleMouseUp, handleTouchStart, handleTouchMove, handleTouchEnd]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Vista 3D" subtitle={product?.name || ''} maxWidth="480px">
      <div className="canvas3d-wrap">
        <canvas 
          ref={canvasRef} 
          className="canvas3d" 
          width="420" 
          height="260"
        />
        <div className="hint3d">
          <i className="fa-solid fa-arrow-pointer"></i> Arrastra para rotar
        </div>
      </div>
      <div className="modal-foot">
        <button className="modal-btn-confirm" onClick={onClose}>
          <i className="fa-solid fa-check"></i> Cerrar
        </button>
      </div>
    </Modal>
  );
}

export default ModalVista3D;
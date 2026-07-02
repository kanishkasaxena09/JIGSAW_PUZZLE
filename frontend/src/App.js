import React, { useState, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage } from 'react-konva';
import useImage from 'use-image';
import axios from 'axios';
import './App.css';

const PuzzlePiece = ({ piece, size, isSelected, onClick }) => {
  const [image] = useImage(piece.url);
  return <KonvaImage image={image} x={piece.currentX} y={piece.currentY} width={size} height={size} onClick={onClick} stroke={isSelected ? "#00ff9d" : "#1a1a2e"} strokeWidth={isSelected ? 6 : 2} shadowBlur={isSelected ? 20 : 5} shadowColor="#00ff9d" cornerRadius={8} style={{ cursor: 'pointer' }} />;
};

function App() {
  const [pieces, setPieces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameStatus, setGameStatus] = useState('idle');

  useEffect(() => {
    if (gameStatus === 'playing') {
      const isSolved = pieces.length > 0 && pieces.every((p, i) => p.currentX === (i % 3) * 150 && p.currentY === Math.floor(i / 3) * 150);
      if (isSolved) { setGameStatus('won'); return; }
      const interval = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { setGameStatus('lost'); return 0; }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [pieces, gameStatus]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post('https://jigsaw-puzzle-2p02.onrender.com/upload?rows=3&cols=3', formData);
    let initialPieces = res.data.pieces.map((p, i) => ({ ...p, id: i, currentX: (i % 3) * 150, currentY: Math.floor(i / 3) * 150 }));
    for (let i = initialPieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [initialPieces[i].currentX, initialPieces[j].currentX] = [initialPieces[j].currentX, initialPieces[i].currentX];
      [initialPieces[i].currentY, initialPieces[j].currentY] = [initialPieces[j].currentY, initialPieces[i].currentY];
    }
    setPieces(initialPieces);
    setGameStatus('playing');
    setTimeLeft(60);
    setMoves(0);
  };

  const performSwap = (id) => {
    if (selectedId === null) {
      setSelectedId(id);
    } else {
      const p1 = pieces.find(p => p.id === selectedId);
      const p2 = pieces.find(p => p.id === id);
      setPieces(prev => prev.map(p => {
        if (p.id === selectedId) return { ...p, currentX: p2.currentX, currentY: p2.currentY };
        if (p.id === id) return { ...p, currentX: p1.currentX, currentY: p1.currentY };
        return p;
      }));
      setMoves(m => m + 1);
      setSelectedId(null);
    }
  };

  return (
    <div className="puzzle-container">
      <h1>AI PUZZLE QUEST</h1>
      <div className="main-layout">
        {gameStatus === 'idle' && (
          <div className="sidebar">
            <input type="file" onChange={handleUpload} id="fileInput" style={{display: 'none'}} />
            <label htmlFor="fileInput" className="custom-upload-btn">SELECT IMAGE</label>
          </div>
        )}
        {gameStatus !== 'idle' && (
          <div className="sidebar">
            <h3>MOVES: {moves}</h3>
            <h3>TIME: {timeLeft}s</h3>
          </div>
        )}
        <div className="game-canvas">
          {gameStatus !== 'playing' && gameStatus !== 'idle' && (
            <div className="overlay">
              <div className="result-box">
                <h1>{gameStatus.toUpperCase()}!</h1>
                <button className="custom-upload-btn" onClick={() => { setPieces([]); setGameStatus('idle'); setMoves(0); setTimeLeft(60); }}>REPLAY</button>
              </div>
            </div>
          )}
          <Stage width={450} height={450}>
            <Layer>
              {pieces.map(p => <PuzzlePiece key={p.id} piece={p} size={150} isSelected={selectedId === p.id} onClick={() => performSwap(p.id)} />)}
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  );
}
export default App;
import React from "react";
import CubeCell from "./CubeCell";
import "./CubeGrid.css";

export default function CubeFace({ faceIndex, cells, handleDrop, handleReplace, handleDragStart, handleCellClick, swapMode }) {
  return (
    <div className="cube-face">
      {cells.map((cell, idx) => (
        <CubeCell
          key={idx}
          cell={cell}
          faceIndex={faceIndex}
          cellIndex={idx}
          onDrop={handleDrop}
          onReplace={handleReplace}
          onDragStart={handleDragStart}
          onCellClick={handleCellClick}
          swapMode={swapMode}
        />
      ))}
    </div>
  );
}

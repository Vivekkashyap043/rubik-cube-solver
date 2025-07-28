import React from "react";
import ColorTile from "./ColorTile";
import "./CubeGrid.css";

export default function ColorPalette({ colors }) {
  return (
    <div className="palette-container">
      {colors.map((c) => (
        <div key={c.name} className="palette-item">
          <ColorTile color={c.color} name={c.name} draggable />
          <span className="count-text">{c.count}</span>
        </div>
      ))}
    </div>
  );
}

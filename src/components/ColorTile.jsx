import React from "react";

export default function ColorTile({ color, name, draggable }) {
  const handleDragStart = (e) => {
    e.dataTransfer.setData("color", JSON.stringify({ name, color }));
  };

  return (
    <div
      className="color-tile"
      style={{ backgroundColor: color }}
      draggable={draggable}
      onDragStart={handleDragStart}
    />
  );
}

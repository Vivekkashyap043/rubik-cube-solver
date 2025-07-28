import React from "react";

export default function ColorTile({ color, name, draggable, count }) {
  const handleDragStart = (e) => {
    if (!draggable || count <= 0) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("color", JSON.stringify({ name, color }));
  };

  return (
    <div
      className={`color-tile ${!draggable || count <= 0 ? 'disabled' : ''}`}
      style={{ backgroundColor: color }}
      draggable={draggable && count > 0}
      onDragStart={handleDragStart}
    />
  );
}

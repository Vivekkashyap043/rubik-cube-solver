import React from "react";

export default function CubeCell({ cell, onDrop, onReplace, onDragStart, cellIndex, faceIndex }) {
    const handleDrop = (e) => {
        e.preventDefault();
        const colorData = JSON.parse(e.dataTransfer.getData("color"));

        // If replacing, restore count of existing color
        if (cell) {
            onReplace(cell.name);
        }

        onDrop(faceIndex, cellIndex, colorData);
    };

    const handleDragOver = (e) => e.preventDefault();

    const handleDragStart = (e) => {
        if (cell) {
            e.dataTransfer.setData(
                "color",
                JSON.stringify({ ...cell, fromCube: true }) // mark source
            );
            onDragStart(faceIndex, cellIndex); // clear this cell visually
        }
    };

    return (
        <div
            className="cube-cell"
            style={{ backgroundColor: cell ? cell.color : "#2c2c2c" }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            draggable={!!cell}
            onDragStart={handleDragStart}
        ></div>
    );
}

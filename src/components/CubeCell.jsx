import React from "react";

export default function CubeCell({ cell, onDrop, onReplace, onDragStart, onCellClick, swapMode, cellIndex, faceIndex }) {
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

    const handleClick = () => {
        if (onCellClick) {
            onCellClick(faceIndex, cellIndex);
        }
    };

    const isSelected = swapMode && swapMode.faceIndex === faceIndex && swapMode.cellIndex === cellIndex;
    const canSwap = swapMode && cell;

    return (
        <div
            className={`cube-cell ${isSelected ? 'selected' : ''} ${canSwap ? 'swappable' : ''}`}
            style={{ backgroundColor: cell ? cell.color : "#2c2c2c" }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            draggable={!!cell}
            onDragStart={handleDragStart}
            onClick={handleClick}
        ></div>
    );
}

import React, { useState, useEffect } from "react";
import CubeFace from "./CubeFace";
import "./CubeGrid.css";

export default function CubeGrid({ colors, updateColorCount, setGridState, gridState }) {
  const [grid, setGrid] = useState(Array(6).fill(Array(9).fill(null)));
  const [swapMode, setSwapMode] = useState(null); // {faceIndex, cellIndex} or null

  // Update grid when external gridState changes (e.g., from scramble)
  useEffect(() => {
    if (gridState && gridState.length === 6) {
      setGrid(gridState);
    }
  }, [gridState]);

  const updateGrid = (newGrid) => {
    setGrid(newGrid);
    setGridState(newGrid); // pass updated grid to parent
  };

  const handleCellClick = (faceIndex, cellIndex) => {
    if (!swapMode) {
      // First cell selection
      if (grid[faceIndex][cellIndex]) {
        setSwapMode({ faceIndex, cellIndex });
      }
    } else {
      // Second cell selection - perform swap
      const { faceIndex: swapFaceIndex, cellIndex: swapCellIndex } = swapMode;
      
      if (swapFaceIndex === faceIndex && swapCellIndex === cellIndex) {
        // Same cell clicked, cancel swap
        setSwapMode(null);
        return;
      }

      // Create a deep copy of the grid
      const newGrid = grid.map(face => [...face]);
      
      // Perform the swap
      const temp = newGrid[swapFaceIndex][swapCellIndex];
      newGrid[swapFaceIndex][swapCellIndex] = newGrid[faceIndex][cellIndex];
      newGrid[faceIndex][cellIndex] = temp;
      
      updateGrid(newGrid);
      setSwapMode(null);
    }
  };

  const handleDrop = (faceIndex, cellIndex, colorData) => {
    const { name, color, fromCube } = colorData;

    // Check if color is available in palette (not from cube drag)
    if (!fromCube) {
      const colorInPalette = colors.find(c => c.name === name);
      if (!colorInPalette || colorInPalette.count <= 0) {
        return; // Don't allow drop if no count available
      }
    }

    updateGrid((prevGrid) =>
      prevGrid.map((face, fIdx) =>
        fIdx === faceIndex
          ? face.map((cell, cIdx) =>
              cIdx === cellIndex ? { name, color } : cell
            )
          : face
      )
    );

    if (!fromCube) updateColorCount(name, -1);
  };

  const handleReplace = (prevColorName) => {
    if (prevColorName) updateColorCount(prevColorName, 1);
  };

  const handleDragStart = (faceIndex, cellIndex) => {
    updateGrid((prevGrid) =>
      prevGrid.map((face, fIdx) =>
        fIdx === faceIndex
          ? face.map((cell, cIdx) => (cIdx === cellIndex ? null : cell))
          : face
      )
    );
  };

  // useEffect(() => {
  //   // Initialize grid with default colors
  //   const initialGrid = Array(6).fill(null).map(() =>
  //     Array(9).fill(null).map((_, idx) => {
  //       const color = colors[idx % colors.length];
  //       return { name: color.name, color: color.color };
  //     })
  //   );
  //   setGrid(initialGrid);
  //   setGridState(initialGrid); // set initial grid state in parent
  // }, [colors, setGridState]);

  // Face labels based on standard center colors (matches cubeSolver.js standard colors)
  const faceLabels = [
    "White Face (Top)", 
    "Orange Face (Left)", 
    "Green Face (Front)", 
    "Red Face (Right)", 
    "Yellow Face (Bottom)", 
    "Blue Face (Back)"
  ];

  return (
    <div>
      {swapMode && (
        <div className="swap-status">
          <p>Click another cell to swap colors, or click the same cell to cancel</p>
        </div>
      )}
      <div className="cube-grid-net">
                {/* White Face (Top) */}
                <div className="row">
                    <div className="spacer"></div>
                    <div className="face">
                        <p className="face-label">{faceLabels[0]}</p>
                        <CubeFace
                            faceIndex={0}
                            cells={grid[0]}
                            handleDrop={handleDrop}
                            handleReplace={handleReplace}
                            handleDragStart={handleDragStart}
                            handleCellClick={handleCellClick}
                            swapMode={swapMode}
                        />
                    </div>
                    <div className="spacer"></div>
                </div>

                {/* Middle row: Orange (Left), Green (Front), Red (Right), Blue (Back) */}
                <div className="row">
                    {faceLabels.slice(1, 4).map((label, idx) => (
                        <div className="face" key={idx + 1}>
                            <p className="face-label">{label}</p>
                            <CubeFace
                                faceIndex={idx + 1}
                                cells={grid[idx + 1]}
                                handleDrop={handleDrop}
                                handleReplace={handleReplace}
                                handleDragStart={handleDragStart}
                                handleCellClick={handleCellClick}
                                swapMode={swapMode}
                            />
                        </div>
                    ))}

                    <div className="face">
                        <p className="face-label">{faceLabels[5]}</p>
                        <CubeFace
                            faceIndex={5}
                            cells={grid[5]}
                            handleDrop={handleDrop}
                            handleReplace={handleReplace}
                            handleDragStart={handleDragStart}
                            handleCellClick={handleCellClick}
                            swapMode={swapMode}
                        />
                    </div>
                </div>

                {/* Yellow Face (Bottom) */}
                <div className="row">
                    <div className="spacer"></div>
                    <div className="face">
                        <p className="face-label">{faceLabels[4]}</p>
                        <CubeFace
                            faceIndex={4}
                            cells={grid[4]}
                            handleDrop={handleDrop}
                            handleReplace={handleReplace}
                            handleDragStart={handleDragStart}
                            handleCellClick={handleCellClick}
                            swapMode={swapMode}
                        />
                    </div>
                    <div className="spacer"></div>
                </div>
            </div>
    </div>
  );
}


import React, { useState, useEffect } from "react";
import CubeFace from "./CubeFace";
import Cube from "cubejs";  // CubeJS import
import "./CubeGrid.css";

export default function CubeGrid({ colors, updateColorCount, setGridState }) {
  const [grid, setGrid] = useState(Array(6).fill(Array(9).fill(null)));

  const updateGrid = (newGrid) => {
    setGrid(newGrid);
    setGridState(newGrid); // pass updated grid to parent
  };

  const handleDrop = (faceIndex, cellIndex, colorData) => {
    const { name, color, fromCube } = colorData;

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

  const faceLabels = ["Top", "Left", "Front", "Right", "Bottom", "Back"];

  return (
                <div className="cube-grid-net">
                {/* Top */}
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
                        />
                    </div>
                    <div className="spacer"></div>
                </div>

                {/* Middle row */}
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
                        />
                    </div>
                </div>

                {/* Bottom */}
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
                        />
                    </div>
                    <div className="spacer"></div>
                </div>
            </div>
  );
}


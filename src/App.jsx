import React, { useState } from "react";
import ColorPalette from "./components/ColorPalette";
import CubeGrid from "./components/CubeGrid";
import { solveCube } from "./utils/cubeSolver";
import "./App.css";

const initialColors = [
  { name: "White", color: "#ffffff", count: 9 },
  { name: "Yellow", color: "#ffff00", count: 9 },
  { name: "Green", color: "#00ff00", count: 9 },
  { name: "Blue", color: "#0000ff", count: 9 },
  { name: "Orange", color: "#ffa500", count: 9 },
  { name: "Red", color: "#ff0000", count: 9 },
];

// Map colors to cube notation
const colorMap = {
  White: "U",
  Yellow: "D",
  Green: "F",
  Blue: "B",
  Orange: "L",
  Red: "R",
};

export default function App() {
  const [colors, setColors] = useState(initialColors);
  const [gridState, setGridState] = useState([]); // full cube state
  const [solution, setSolution] = useState("");

  const updateColorCount = (colorName, delta) => {
    setColors((prev) =>
      prev.map((c) =>
        c.name === colorName ? { ...c, count: c.count + delta } : c
      )
    );
  };

  const handleSolve = () => {
    // Validate all cells filled
    const allFilled = gridState.flat().every((cell) => cell !== null);
    if (!allFilled) {
      alert("Fill all cube faces first!");
      return;
    }

    try {
      // Use our frontend solver with human-readable steps
      const humanSteps = solveCube(gridState);
      
      if (humanSteps.length === 0 || (humanSteps.length === 1 && humanSteps[0].includes("already solved"))) {
        setSolution("Cube is already solved!");
      } else {
        // Add step numbers to rotation instructions only
        const formattedSolution = humanSteps.map((step, index) => 
          `${index + 1}. ${step}`
        ).join("\n");
        setSolution(formattedSolution);
      }
    } catch (err) {
      console.error("Solver error:", err);
      alert("Error solving cube: " + err.message);
    }
  };

  const handleScramble = () => {
    try {
      // Use the reliable method that guarantees exactly 9 of each color
      generateRandomValidCube();
    } catch (err) {
      console.error("Error scrambling cube:", err);
      // Fallback: generate random colors that follow cube rules
      generateRandomValidCube();
    }
  };

  const generateRandomValidCube = () => {
    // Create a valid cube state by ensuring each color appears exactly 9 times
    const availableColors = [...colors];
    const allStickers = [];
    
    // Create exactly 9 stickers for each color
    availableColors.forEach(color => {
      for (let i = 0; i < 9; i++) {
        allStickers.push({ name: color.name, color: color.color });
      }
    });
    
    // Shuffle the stickers using Fisher-Yates algorithm
    for (let i = allStickers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allStickers[i], allStickers[j]] = [allStickers[j], allStickers[i]];
    }
    
    // Arrange into 6 faces of 9 stickers each
    const scrambledGrid = Array(6).fill(null).map((_, faceIndex) => {
      return Array(9).fill(null).map((_, cellIndex) => {
        return allStickers[faceIndex * 9 + cellIndex];
      });
    });
    
    // Validate that each color appears exactly 9 times
    const colorCount = {};
    scrambledGrid.flat().forEach(cell => {
      colorCount[cell.name] = (colorCount[cell.name] || 0) + 1;
    });
    
    const isValid = Object.values(colorCount).every(count => count === 9) && 
                   Object.keys(colorCount).length === 6;
    
    if (!isValid) {
      console.error('Invalid scramble generated:', colorCount);
      // Retry once more
      return generateRandomValidCube();
    }
    
    // Reset all color counts to 0 since cube is now filled
    setColors(prevColors => 
      prevColors.map(color => ({ ...color, count: 0 }))
    );
    
    setGridState(scrambledGrid);
    setSolution("");
    
    console.log('Scramble generated with color distribution:', colorCount);
  };
  

  const handleClear = () => {
    setGridState(Array(6).fill(Array(9).fill(null)));
    setColors(initialColors); // Reset color counts
    setSolution("");
  };

  return (
    <div className="app-container">
      <div className="left-pane">
        <div>
          <h1 style={{ textAlign: "center" }}>Rubik Cube Puzzle</h1>
          <div className="instructions-panel">
            <p className="instruction-text">
              • Drag colors from palette to cube cells<br/>
              • Click any filled cell, then click another to swap colors<br/>
              • Use "Scramble" for random valid configuration
            </p>
          </div>
          <ColorPalette colors={colors} />
          <CubeGrid
            colors={colors}
            updateColorCount={updateColorCount}
            setGridState={setGridState} // pass callback
            gridState={gridState} // pass current state
          />
          <div className="button-container">
            <button className="scramble-btn" onClick={handleScramble}>Scramble</button>
            <button className="clear-btn" onClick={handleClear}>Clear</button>
            <button className="solve-btn" onClick={handleSolve}>Solve</button>
          </div>
        </div>
      </div>
      
      <div className="right-pane">
        <h2>Solution Steps</h2>
        <div className="solution-container">
          <pre className="solution-text">{solution || "No solution yet\n\nFill the cube faces with colors, then click 'Solve' to get step-by-step solution."}</pre>
        </div>
        <div className="solution-info">
          <p className="instructions">
            <strong>Face Orientation:</strong><br/>
            • Up = Top face<br/>
            • Down = Bottom face<br/>
            • Front = Face towards you<br/>
            • Back = Face away from you<br/>
            • Left = Left side face<br/>
            • Right = Right side face
          </p>
        </div>
      </div>
    </div>
  );
}
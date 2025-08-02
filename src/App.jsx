import React, { useState } from "react";
import ColorPalette from "./components/ColorPalette";
import CubeGrid from "./components/CubeGrid";
import ImageInput from "./components/ImageInput";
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
  const [notation, setNotation] = useState("");
  const [inputMode, setInputMode] = useState("manual"); // "manual" or "image"

  const updateColorCount = (colorName, delta) => {
    setColors((prev) =>
      prev.map((c) =>
        c.name === colorName ? { ...c, count: c.count + delta } : c
      )
    );
  };

  const handleSolveFromImages = (detectedCubeState) => {
    try {
      // Reset all color counts to 0 since cube is now filled
      setColors(prevColors => 
        prevColors.map(color => ({ ...color, count: 0 }))
      );
      
      setGridState(detectedCubeState);
      
      // Validate the detected cube
      const colorCount = {};
      detectedCubeState.flat().forEach(cell => {
        if (cell && cell.name) {
          colorCount[cell.name] = (colorCount[cell.name] || 0) + 1;
        }
      });
      
      console.log('Detected cube with color distribution:', colorCount);
      
      // Automatically solve the detected cube
      const result = solveCube(detectedCubeState);
      
      if (result.steps.length === 0 || (result.steps.length === 1 && result.steps[0].includes("already solved"))) {
        setSolution("Cube is already solved!");
        setNotation("");
      } else {
        // Format detailed steps with numbers
        const formattedSolution = result.steps.map((step, index) => 
          `${index + 1}. ${step}`
        ).join("\n");
        setSolution(formattedSolution);
        
        // Set compact notation
        setNotation(result.notation.join(" "));
      }
      
    } catch (err) {
      console.error("Solver error:", err);
      alert("Error solving detected cube: " + err.message);
    }
  };

  const handleCubeDetected = (detectedCubeState) => {
    // Reset all color counts to 0 since cube is now filled
    setColors(prevColors => 
      prevColors.map(color => ({ ...color, count: 0 }))
    );
    
    setGridState(detectedCubeState);
    setSolution("");
    
    // Validate the detected cube
    const colorCount = {};
    detectedCubeState.flat().forEach(cell => {
      if (cell && cell.name) {
        colorCount[cell.name] = (colorCount[cell.name] || 0) + 1;
      }
    });
    
    console.log('Detected cube with color distribution:', colorCount);
  };

  const handleSolve = () => {
    // Validate all cells filled
    const allFilled = gridState.flat().every((cell) => cell !== null);
    if (!allFilled) {
      alert("Fill all cube faces first!");
      return;
    }

    try {
      // Use our frontend solver with detailed steps and notation
      const result = solveCube(gridState);
      
      if (result.steps.length === 0 || (result.steps.length === 1 && result.steps[0].includes("already solved"))) {
        setSolution("Cube is already solved!");
        setNotation("");
      } else {
        // Format detailed steps with numbers
        const formattedSolution = result.steps.map((step, index) => 
          `${index + 1}. ${step}`
        ).join("\n");
        setSolution(formattedSolution);
        
        // Set compact notation
        setNotation(result.notation.join(" "));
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
          
          {/* Input Mode Toggle */}
          <div className="input-mode-toggle">
            <button 
              className={`mode-btn ${inputMode === "manual" ? "active" : ""}`}
              onClick={() => setInputMode("manual")}
            >
              🎨 Manual Input
            </button>
            <button 
              className={`mode-btn ${inputMode === "image" ? "active" : ""}`}
              onClick={() => setInputMode("image")}
            >
              📷 Image Input
            </button>
          </div>

          {inputMode === "manual" ? (
            <>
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
                setGridState={setGridState}
                gridState={gridState}
              />
              <div className="button-container">
                <button className="scramble-btn" onClick={handleScramble}>Scramble</button>
                <button className="clear-btn" onClick={handleClear}>Clear</button>
                <button className="solve-btn" onClick={handleSolve}>Solve</button>
              </div>
            </>
          ) : (
            <>
              <ImageInput 
                onSolveFromImages={handleSolveFromImages}
                colors={colors}
              />
              <CubeGrid
                colors={colors}
                updateColorCount={updateColorCount}
                setGridState={setGridState}
                gridState={gridState}
              />
            </>
          )}
        </div>
      </div>
      
      <div className="right-pane">
        <h2>Solution Steps</h2>
        <div className="solution-container">
          {solution ? (
            <div className="solution-display">
              <div className="solution-steps">
                <pre className="solution-text">{solution}</pre>
              </div>
              
              {notation && (
                <div className="solution-notation">
                  <h3>Compact Notation:</h3>
                  <div className="notation-string">{notation}</div>
                </div>
              )}
            </div>
          ) : (
            <pre className="solution-text">No solution yet

Fill the cube faces with colors, then click 'Solve' to get step-by-step solution.</pre>
          )}
        </div>
      </div>
    </div>
  );
}
import React, { useState } from "react";
import ColorPalette from "./components/ColorPalette";
import CubeGrid from "./components/CubeGrid";
import cubejs from "cubejs";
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

    // Convert to notation string
    const notation = gridState
      .flat()
      .map((cell) => colorMap[cell.name] || "?")
      .join("");

    // Validate notation length
    if (notation.includes("?") || notation.length !== 54) {
      alert("Invalid color mapping");
      return;
    }

    try {
      const solver = cubejs();
      solver.fromString(notation);
      const result = solver.solve(); // solution moves
      setSolution(result.split(" ").join("\n")); // display nicely
    } catch (err) {
      alert("Error solving cube: " + err.message);
    }
  };

  const handleScramble = () => {
    const solver = cubejs();
    const scrambleMoves = solver.scramble(20); // generate 20 random moves
    const scrambledNotation = scrambleMoves.join(" ");
    const scrambledState = solver.fromString(scrambledNotation);
    setGridState(scrambledState); // update grid state with scrambled cube
    setSolution(""); // clear previous solution
  };
  

  return (
    <div className="app-container">
      <div className="left-pane">
        <div>
          <h1 style={{ textAlign: "center" }}>Rubik Cube Puzzle</h1>
          <ColorPalette colors={colors} />
          <CubeGrid
            colors={colors}
            updateColorCount={updateColorCount}
            setGridState={setGridState} // pass callback
          />
          <p className="scramble-text">Click "Scramble" to mix up the cube with random moves.</p>
          <button className="scramble-btn" onClick={handleScramble}>Scramble</button>
          <button className="solve-btn" onClick={handleSolve}>Solve</button>
        </div>
      </div>
      
      <div className="right-pane">
        <h2>Solution</h2>
        <pre className="solution-text">{solution || "No solution yet"}</pre>
        <p className="instructions">
          Fill the cube faces with colors, then click "Solve" to get the solution.
        </p>
      </div>
    </div>
  );
}

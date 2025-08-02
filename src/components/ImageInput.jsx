import React, { useState, useRef } from 'react';
import './ImageInput.css';

const ImageInput = ({ onSolveFromImages, colors }) => {
  const [uploadedImages, setUploadedImages] = useState(Array(6).fill(null));
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef(null);

  // Face names based on standard center colors (matches cubeSolver.js standard colors)
  const faceNames = [
    'White Face (Top)', 
    'Orange Face (Left)', 
    'Green Face (Front)', 
    'Red Face (Right)', 
    'Yellow Face (Bottom)', 
    'Blue Face (Back)'
  ];

  const handleImageUpload = (event, faceIndex) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImages = [...uploadedImages];
        newImages[faceIndex] = e.target.result;
        setUploadedImages(newImages);
      };
      reader.readAsDataURL(file);
    }
  };

  const processAndSolve = async () => {
    setIsProcessing(true);
    
    try {
      // Check if all images are uploaded
      const missingImages = uploadedImages.filter(img => img === null);
      if (missingImages.length > 0) {
        alert('Please upload all 6 face images before solving');
        setIsProcessing(false);
        return;
      }

      const cubeState = Array(6).fill(null).map(() => Array(9).fill(null));
      
      for (let faceIndex = 0; faceIndex < 6; faceIndex++) {
        if (uploadedImages[faceIndex]) {
          const faceColors = await detectColorsFromImage(uploadedImages[faceIndex]);
          cubeState[faceIndex] = faceColors;
        }
      }
      
      // Validate the detected cube
      const colorCount = validateDetectedCube(cubeState);
      console.log('Detected colors:', colorCount);
      
      // Send to parent for solving
      onSolveFromImages(cubeState);
      
    } catch (error) {
      console.error('Error processing images:', error);
      alert('Error processing images. Please try again with clearer photos.');
    }
    
    setIsProcessing(false);
  };

  const detectColorsFromImage = (imageSrc) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = canvasRef.current;
          if (!canvas) {
            reject(new Error('Canvas not available'));
            return;
          }
          
          const ctx = canvas.getContext('2d');
          
          // Set canvas size
          canvas.width = img.width;
          canvas.height = img.height;
          
          // Draw image
          ctx.drawImage(img, 0, 0);
          
          // Extract colors from 9 grid positions
          const gridColors = [];
          const cellWidth = img.width / 3;
          const cellHeight = img.height / 3;
          
          for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
              const x = Math.floor(col * cellWidth + cellWidth / 2);
              const y = Math.floor(row * cellHeight + cellHeight / 2);
              
              // Sample multiple pixels for better accuracy
              let totalR = 0, totalG = 0, totalB = 0;
              const sampleSize = 5;
              
              for (let dx = -sampleSize; dx <= sampleSize; dx++) {
                for (let dy = -sampleSize; dy <= sampleSize; dy++) {
                  const sampleX = Math.max(0, Math.min(img.width - 1, x + dx));
                  const sampleY = Math.max(0, Math.min(img.height - 1, y + dy));
                  
                  const imageData = ctx.getImageData(sampleX, sampleY, 1, 1);
                  const [r, g, b] = imageData.data;
                  
                  totalR += r;
                  totalG += g;
                  totalB += b;
                }
              }
              
              const pixelCount = (sampleSize * 2 + 1) ** 2;
              const avgR = Math.round(totalR / pixelCount);
              const avgG = Math.round(totalG / pixelCount);
              const avgB = Math.round(totalB / pixelCount);
              
              const detectedColor = classifyColor(avgR, avgG, avgB);
              gridColors.push(detectedColor);
            }
          }
          
          resolve(gridColors);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      
      img.src = imageSrc;
    });
  };

  const classifyColor = (r, g, b) => {
    // Enhanced color classification with better thresholds
    const colorMap = [
      { name: 'White', color: '#ffffff', rgb: [255, 255, 255] },
      { name: 'Yellow', color: '#ffff00', rgb: [255, 255, 0] },
      { name: 'Green', color: '#00ff00', rgb: [0, 255, 0] },
      { name: 'Blue', color: '#0000ff', rgb: [0, 0, 255] },
      { name: 'Orange', color: '#ffa500', rgb: [255, 165, 0] },
      { name: 'Red', color: '#ff0000', rgb: [255, 0, 0] }
    ];

    // Calculate weighted distance considering human color perception
    const colorDistances = colorMap.map(colorInfo => {
      const [targetR, targetG, targetB] = colorInfo.rgb;
      
      // Weighted Euclidean distance (human eye is more sensitive to green)
      const distance = Math.sqrt(
        2 * Math.pow(r - targetR, 2) + 
        4 * Math.pow(g - targetG, 2) + 
        3 * Math.pow(b - targetB, 2)
      );
      
      return { ...colorInfo, distance };
    });
    
    // Find closest color
    const closestColor = colorDistances.reduce((min, current) => 
      current.distance < min.distance ? current : min
    );
    
    return {
      name: closestColor.name,
      color: closestColor.color
    };
  };

  const validateDetectedCube = (cubeState) => {
    const colorCount = {};
    cubeState.flat().forEach(cell => {
      if (cell && cell.name) {
        colorCount[cell.name] = (colorCount[cell.name] || 0) + 1;
      }
    });
    
    const expectedColors = ['White', 'Yellow', 'Green', 'Blue', 'Orange', 'Red'];
    const isValid = expectedColors.every(color => colorCount[color] === 9);
    
    if (!isValid) {
      const missingColors = expectedColors.filter(color => colorCount[color] !== 9);
      alert(`Color detection may be inaccurate. Issues with: ${missingColors.join(', ')}\n\nTip: Ensure good lighting and clear images of each face.`);
    }
    
    return colorCount;
  };

  const clearImages = () => {
    setUploadedImages(Array(6).fill(null));
    setCurrentFace(0);
  };

  return (
    <div className="image-input-container">
      <h3>📷 Upload Cube Face Images</h3>
      
      <div className="upload-instructions">
        <p>Upload clear photos of each cube face in good lighting</p>
        <p>Make sure the entire face is visible and well-lit</p>
      </div>

      <div className="face-upload-grid">
        {faceNames.map((faceName, index) => (
          <div key={index} className="face-upload-item">
            <label className="face-label">{faceName}</label>
            <div className="image-upload-box">
              {uploadedImages[index] ? (
                <img 
                  src={uploadedImages[index]} 
                  alt={`${faceName} face`}
                  className="uploaded-image"
                />
              ) : (
                <div className="upload-placeholder">
                  <span>📸</span>
                  <span>Click to upload</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, index)}
                className="file-input"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="image-actions">
        <button 
          onClick={processAndSolve}
          disabled={isProcessing || uploadedImages.every(img => img === null)}
          className="solve-btn"
        >
          {isProcessing ? '🔄 Processing & Solving...' : '🎯 Solve Cube'}
        </button>
        
        <button 
          onClick={clearImages}
          className="clear-btn"
        >
          🗑️ Clear All
        </button>
      </div>

      <canvas 
        ref={canvasRef} 
        style={{ display: 'none' }}
      />

      <div className="tips">
        <h4>📋 Tips for best results:</h4>
        <ul>
          <li>Take photos in good, even lighting</li>
          <li>Ensure the entire face is visible</li>
          <li>Hold the cube steady to avoid blur</li>
          <li>Try to keep the face parallel to the camera</li>
        </ul>
      </div>
    </div>
  );
};

export default ImageInput;

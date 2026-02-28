async function detectDisease(imagePath) {
    const responses = [
      {
        disease: "Leaf Spot",
        severity: "Moderate",
        treatment: "Use neem oil spray and remove infected leaves.",
      },
      {
        disease: "Powdery Mildew",
        severity: "Mild",
        treatment: "Improve air circulation and apply fungicide.",
      },
      {
        disease: "Bacterial Blight",
        severity: "High",
        treatment: "Remove infected plants and use copper-based spray.",
      },
    ];
  
    const random = Math.floor(Math.random() * responses.length);
    const res = responses[random];
  
    return `
  Disease: ${res.disease}
  Severity: ${res.severity}
  Treatment: ${res.treatment}
  `;
  }
  
  module.exports = detectDisease;
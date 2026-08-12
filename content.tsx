import type { PlasmoCSConfig } from "plasmo"
import { useState, useEffect } from "react"

export const config: PlasmoCSConfig = {
  matches: ["*://*.amazon.in/*", "*://*.amazon.com/*"]
}

export default function ShoppingAssistantUI() {
  // State variables to hold our scraped data
  const [productName, setProductName] = useState("Scanning...")
  const [price, setPrice] = useState("...")
  const [rating, setRating] = useState("...")
  
  // State variables for our AI button interactions
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [aiMessage, setAiMessage] = useState("")

  useEffect(() => {
    // Wait a brief moment for Amazon to load, then scrape!
    setTimeout(() => {
      // 1. Get Title
      const titleEl = document.getElementById("productTitle");
      if (titleEl) setProductName(titleEl.innerText.trim().substring(0, 35) + "...");

      // 2. Get Price
      const priceEl = document.querySelector(".a-price-whole");
      if (priceEl) setPrice("₹" + priceEl.innerText.trim());

      // 3. Get Rating (Using Amazon's specific popover ID)
      const ratingEl = document.querySelector("#acrPopover");
      if (ratingEl) setRating(ratingEl.getAttribute("title") || "Rating not found");

    }, 1500)
  }, [])

  // Function that runs when the user clicks the button
  const handleAnalyzeClick = () => {
    setIsAnalyzing(true)
    setAiMessage("AI is reading reviews and product details...")
    
    // Day 3 Prep: We will connect the REAL AI API here later! 
    // For now, we simulate a 3-second delay to test our UI.
    setTimeout(() => {
      setIsAnalyzing(false)
      setAiMessage("✅ This looks like a great deal! High ratings and good specs.")
    }, 3000)
  }

  return (
    <div style={{
      position: "fixed",
      top: "120px",
      right: "20px",
      padding: "20px",
      backgroundColor: "white",
      border: "3px solid #ff9900",
      borderRadius: "12px",
      zIndex: 999999,
      boxShadow: "0px 8px 20px rgba(0,0,0,0.3)",
      width: "300px",
      fontFamily: "Arial, sans-serif",
      color: "#333"
    }}>
      <h3 style={{ margin: "0 0 12px 0", fontSize: "18px" }}>🤖 AI Assistant</h3>
      
      <p style={{ margin: "0 0 8px 0", fontSize: "13px" }}>
        <strong>Found:</strong> {productName}
      </p>
      <p style={{ margin: "0 0 8px 0", fontSize: "13px" }}>
        <strong>Rating:</strong> ⭐ {rating}
      </p>
      <p style={{ margin: "0 0 15px 0", fontSize: "18px", color: "#B12704", fontWeight: "bold" }}>
        <strong>Price:</strong> {price}
      </p>

      {/* This box only appears if the AI has a message to show */}
      {aiMessage && (
        <div style={{ 
          marginBottom: "15px", 
          padding: "10px", 
          backgroundColor: "#f0f8ff", 
          borderRadius: "8px",
          fontSize: "13px",
          fontStyle: "italic",
          borderLeft: "4px solid #007bff"
        }}>
          {aiMessage}
        </div>
      )}
      
      <button 
        onClick={handleAnalyzeClick}
        disabled={isAnalyzing}
        style={{ 
          width: "100%", 
          backgroundColor: isAnalyzing ? "#cccccc" : "#ffd814", 
          color: "black", 
          border: "1px solid #fcd200", 
          padding: "10px", 
          borderRadius: "20px", 
          cursor: isAnalyzing ? "not-allowed" : "pointer",
          fontWeight: "bold",
          fontSize: "14px"
      }}>
        {isAnalyzing ? "⏳ Analyzing..." : "✨ Analyze with AI"}
      </button>
    </div>
  )
}
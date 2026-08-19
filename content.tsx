import type { PlasmoCSConfig } from "plasmo"
import { useState, useEffect } from "react"

export const config: PlasmoCSConfig = {
  matches: ["*://*.amazon.in/*", "*://*.amazon.com/*"]
}

// 🛑 Put your actual real Gemini API key right here!


export default function ShoppingAssistantUI() {
  const [productName, setProductName] = useState("Scanning...")
  const [price, setPrice] = useState("...")
  const [rating, setRating] = useState("...")
  const [specs, setSpecs] = useState("...")
  
  const [modelNumber, setModelNumber] = useState("")

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [aiMessage, setAiMessage] = useState("")
  const [isMinimized, setIsMinimized] = useState(false)

  const [flipkartPrice, setFlipkartPrice] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  // A helper variable so buttons don't fire before the data is ready
  const isScanning = productName === "Scanning...";

  useEffect(() => {
    setTimeout(() => {
      const titleEl = document.getElementById("productTitle");
      if (titleEl) setProductName(titleEl.innerText.trim().substring(0, 35) + "...");

      const priceEl = document.querySelector(".a-price-whole");
      if (priceEl) setPrice("₹" + priceEl.innerText.trim());

      const ratingEl = document.querySelector("span[data-hook='rating-out-of-text']") || document.querySelector("#acrPopover") || document.querySelector(".a-icon-alt");
      if (ratingEl) {
         let rawRating = ratingEl.getAttribute("title") || ratingEl.textContent?.trim() || "";
         setRating(rawRating.replace(" out of ", "/").replace(" stars", "") || "Not found");
      }

      const specsEl = document.querySelector("#feature-bullets");
      if (specsEl) setSpecs(specsEl.innerText.trim().substring(0, 150) + "...");

      let extractedModel = "";
      const techTableRows = document.querySelectorAll("#productDetails_techSpec_section_1 tr, #productDetails_techSpec_section_2 tr");
      techTableRows.forEach(row => {
          const header = row.querySelector("th")?.textContent?.toLowerCase() || "";
          if (header.includes("item model number") || header.includes("model name")) {
              extractedModel = row.querySelector("td")?.textContent?.trim() || "";
          }
      });

      if (!extractedModel) {
          const detailBullets = document.querySelectorAll("#detailBullets_feature_div li");
          detailBullets.forEach(li => {
              const text = li.textContent?.toLowerCase() || "";
              if (text.includes("item model number")) {
                  extractedModel = text.split(":")[1]?.trim() || "";
              }
          });
      }
      
      setModelNumber(extractedModel);
    }, 1500)
  }, [])

  const checkFlipkart = () => {
    setIsChecking(true)
    
    chrome.runtime.sendMessage(
      { 
        type: "FETCH_FLIPKART_PRICE", 
        query: productName,
        modelNumber: modelNumber
      },
      (response) => {
        setIsChecking(false)
        if (response?.found) {
            setFlipkartPrice(response.price);
        } else {
            setFlipkartPrice("Not found (No exact match)");
            console.log("SerpApi Reason:", response?.reason);
        }
      }
    )
  }

  const handleAnalyzeClick = async () => {
    // 🚨 We removed the old GEMINI_API_KEY if-statement check from here!

    setIsAnalyzing(true);
    setAiMessage("🧠 AI is analyzing the specs and pricing...");

    try {
        const flipkartLine = flipkartPrice && flipkartPrice !== "Not found (No exact match)"
          ? `Flipkart Price for same/similar product: ${flipkartPrice}`
          : `Flipkart Price: Not checked or not found`;

        const prompt = `You are an expert AI Shopping Assistant. Analyze this Amazon product:
        Name: ${productName}
        Price: ${price}
        Rating: ${rating}
        Features: ${specs}
        ${flipkartLine}

        Provide your response exactly in this format:
        ✅ Pros: (List 2 good things)
        ❌ Cons: (List 1 bad thing or warning)
        💰 Price Comparison: (If Flipkart price is available and cheaper, say so explicitly with the price difference. If not available, say "Comparison not run.")
        💡 Verdict: (1 short sentence summary)`;

        // 🌟 Pointing to your new secure backend!
        const response = await fetch("http://localhost:3000/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: prompt })
        });

        if (!response.ok) {
            throw new Error(`Server rejected the request: ${response.status}`);
        }

        const data = await response.json();

        // Reading the AI response from our backend structure
        if (data.candidates && data.candidates.length > 0) {
             setAiMessage(data.candidates[0].content.parts[0].text);
        } else {
             setAiMessage("❌ Error: Could not read the AI's thoughts.");
             console.log("Full data:", data);
        }

    } catch (error: any) {
        setAiMessage("❌ Error: " + error.message);
        console.error("The exact error is:", error);
    } finally {
        setIsAnalyzing(false);
    }
  }

  if (isMinimized) {
      return (
        <div style={{
            position: "fixed", top: "120px", right: "20px", padding: "10px 15px",
            backgroundColor: "#ff9900", color: "white", borderRadius: "20px",
            zIndex: 999999, cursor: "pointer", fontWeight: "bold",
            boxShadow: "0px 4px 10px rgba(0,0,0,0.3)"
          }}
          onClick={() => setIsMinimized(false)}
        >
          🤖 Open AI Assistant
        </div>
      )
  }

  return (
    <div style={{
      position: "fixed", top: "120px", right: "20px", padding: "20px",
      backgroundColor: "white", border: "3px solid #ff9900", borderRadius: "12px",
      zIndex: 999999, boxShadow: "0px 8px 20px rgba(0,0,0,0.3)", width: "300px",
      fontFamily: "Arial, sans-serif", color: "#333"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <h3 style={{ margin: 0, fontSize: "18px" }}>🤖 AI Assistant</h3>
        <button
          onClick={() => setIsMinimized(true)}
          style={{ background: "none", border: "none", fontSize: "16px", cursor: "pointer" }}
        >
          ➖
        </button>
      </div>

      <p style={{ margin: "0 0 8px 0", fontSize: "13px" }}><strong>Found:</strong> {productName}</p>
      <p style={{ margin: "0 0 8px 0", fontSize: "13px" }}><strong>Rating:</strong> ⭐ {rating}</p>
      <p style={{ margin: "0 0 15px 0", fontSize: "18px", color: "#B12704", fontWeight: "bold" }}><strong>Price:</strong> {price}</p>

      <button
        onClick={checkFlipkart}
        // Disables the button while scraping Amazon OR while fetching from SerpApi
        disabled={isScanning || isChecking}
        style={{
          width: "100%", backgroundColor: (isScanning || isChecking) ? "#cccccc" : "#2874f0", color: "white",
          border: "none", padding: "10px", borderRadius: "20px", marginBottom: "10px",
          cursor: (isScanning || isChecking) ? "not-allowed" : "pointer", fontWeight: "bold", fontSize: "14px"
        }}>
        {isChecking ? "🔍 Checking..." : "🔍 Check Flipkart Price"}
      </button>

      {flipkartPrice && (
        <p style={{ margin: "0 0 10px 0", fontSize: "13px" }}>
          <strong>Flipkart:</strong> {flipkartPrice}
        </p>
      )}

      {aiMessage && (
        <div style={{
          marginBottom: "15px", padding: "12px", backgroundColor: "#f8f9fa",
          borderRadius: "8px", fontSize: "14px", border: "1px solid #e0e0e0",
          whiteSpace: "pre-wrap",
          lineHeight: "1.5"
        }}>
          {aiMessage}
        </div>
      )}

      <button
        onClick={handleAnalyzeClick}
        // Disables the button while scanning Amazon OR while talking to Gemini
        disabled={isScanning || isAnalyzing}
        style={{
          width: "100%", backgroundColor: (isScanning || isAnalyzing) ? "#cccccc" : "#ffd814", color: "black",
          border: "1px solid #fcd200", padding: "10px", borderRadius: "20px",
          cursor: (isScanning || isAnalyzing) ? "not-allowed" : "pointer", fontWeight: "bold", fontSize: "14px"
      }}>
        {isAnalyzing ? "🧠 Thinking..." : "✨ Analyze with AI"}
      </button>
    </div>
  )
}
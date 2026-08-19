export {}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "FETCH_FLIPKART_PRICE") {
    fetchFlipkartFromBackend(message.query, message.modelNumber).then(sendResponse)
    return true 
  }
})

async function fetchFlipkartFromBackend(query: string, modelNumber: string) {
  try {
    // 🌟 Pointing to your new secure backend!
    const response = await fetch("http://localhost:3000/api/flipkart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, modelNumber })
    });
    
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Backend Fetch Error:", err);
    return { found: false, error: String(err) }
  }
}
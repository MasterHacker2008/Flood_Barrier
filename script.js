let ws;

function connectWS() {
  ws = new WebSocket("ws://192.168.0.85/ws");  // Pico's IP

  ws.onopen = () => {
    console.log("WebSocket connected");
  };

  ws.onmessage = (event) => {
    console.log("WS message:", event.data);
  };

  ws.onclose = () => {
    console.warn("WebSocket closed — retrying in 2s");
    setTimeout(connectWS, 2000);
  };

  ws.onerror = (err) => {
    console.error("WebSocket error:", err);
  };
}

// Start connection
connectWS();


// --- Helper functions with safety checks ---

function wsSend(msg) {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    console.warn("WS not ready, cannot send:", msg);
    return;
  }
  ws.send(msg);
}


// --- Commands ---

function getLevel() {
  wsSend("get_level");
}

function getStatus() {
  wsSend("get_status");
}

function deployBarrier() {
  console.log("Deploying barrier");
  wsSend("deploy");
}

function closeBarrier() {
  console.log("Closing barrier");
  wsSend("retract");     // FIXED: matches Pico code
}


// --- Flood level setter ---

function setFloodLevelFromInput() {
  const input = document.getElementById("floodLevel");
  if (!input) return;

  const raw = input.value;
  const value = parseFloat(raw);

  if (Number.isNaN(value)) {
    console.warn("Invalid flood level:", raw);
    return;
  }

  wsSend(`set_level:${value}`);

  const waterLevelEl = document.getElementById("waterLevel");
  if (waterLevelEl) waterLevelEl.textContent = String(value);
}


// --- UI Wiring ---

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("setFloodLevel");
  if (btn) btn.addEventListener("click", setFloodLevelFromInput);

  const switches = document.querySelectorAll(
    '.row .switch input[type="checkbox"]'
  );

  switches.forEach((input) => {
    const row = input.closest(".row");
    const label = row ? row.querySelector("p") : null;
    const text = label ? label.textContent.trim().toLowerCase() : "";

    if (text.includes("deploy barrier")) {
      input.addEventListener("change", () => {
        const statusEl = document.getElementById("status");

        if (input.checked) {
          deployBarrier();
          if (statusEl) statusEl.textContent = "Deployed";
        } else {
          closeBarrier();
          if (statusEl) statusEl.textContent = "Closed";
        }
      });
    }
  });
});

const form = document.getElementById("mathForm");
const input = document.getElementById("questionInput");
const chatBox = document.getElementById("chatBox");
const clearBtn = document.getElementById("clearChat");
const toggleBtn = document.getElementById("toggleTheme");
const emptyState = document.querySelector(".empty-state");
const typingAnimation = document.querySelector(".typing-animation");

// Check for saved theme preference
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
  toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
}

// Handle typing animation
function showTypingAnimation() {
  typingAnimation.style.display = "flex";
  typingAnimation.style.opacity = "0";
  void typingAnimation.offsetWidth; // Force reflow
  typingAnimation.style.opacity = "1";
  
  setTimeout(() => {
    typingAnimation.style.opacity = "0";
    setTimeout(() => {
      typingAnimation.style.display = "none";
    }, 500);
  }, 3000);
}

// Periodically show typing animation
function scheduleTypingAnimation() {
  const delay = Math.random() * 20000 + 15000; // Random between 15-35 seconds
  setTimeout(() => {
    if (!document.hidden) { // Only show if tab is visible
      showTypingAnimation();
    }
    scheduleTypingAnimation();
  }, delay);
}

// Auto greeting from bot
function sendAutoGreeting() {
  setTimeout(() => {
    const greetings = [
      "👋 Hi there! How can I help with math today?",
      "Hello! I'm MathBot - ready to solve some equations?",
      "Need help with a math problem? I'm here to assist!",
      "Welcome! What math question can I help you with?",
      "Hi! I can solve math problems for you. What would you like to know?"
    ];
    
    // Show typing indicator
    const typingIndicator = document.createElement("p");
    typingIndicator.className = "bot typing";
    typingIndicator.textContent = "";
    chatBox.appendChild(typingIndicator);
    chatBox.scrollTop = chatBox.scrollHeight;
    
    // Remove empty state if present
    if (emptyState) {
      emptyState.remove();
    }
    
    // After a short delay, show the greeting
    setTimeout(() => {
      typingIndicator.remove();
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      addMessage(randomGreeting, "bot", false); // Don't save to history
    }, 1500);
  }, 800);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = input.value.trim();
  if (!question) return;

  // Remove empty state if present
  if (emptyState) {
    emptyState.remove();
  }

  // Hide typing animation if visible
  if (typingAnimation.style.opacity !== "0") {
    typingAnimation.style.opacity = "0";
  }

  addMessage(question, "user");
  input.value = "";
  input.focus();

  // Create typing indicator
  const typingIndicator = document.createElement("p");
  typingIndicator.className = "bot typing";
  typingIndicator.textContent = "Thinking";
  chatBox.appendChild(typingIndicator);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const res = await fetch("/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    
    // Remove typing indicator
    typingIndicator.remove();
    
    const data = await res.json();
    addMessage(data.answer || "🤖 Couldn't understand that equation.", "bot");
  } catch (err) {
    // Remove typing indicator
    typingIndicator.remove();
    addMessage("❌ Error connecting to server.", "bot");
  }
});

function addMessage(msg, sender, saveHistory = true) {
  const p = document.createElement("p");
  p.className = sender;

  // Apply different animation styles based on sender
  if (sender === "bot") {
    p.style.opacity = "0";
    p.style.transform = "translateY(10px)";
    p.textContent = msg;
    
    chatBox.appendChild(p);
    
    // Trigger reflow for animation
    void p.offsetWidth;
    
    p.style.opacity = "1";
    p.style.transform = "translateY(0)";
  } else {
    p.textContent = msg;
    chatBox.appendChild(p);
  }
  
  chatBox.scrollTop = chatBox.scrollHeight;
  
  // Only save to history if specified (default is true)
  if (saveHistory) {
    saveToHistory({ msg, sender });
  }
}

clearBtn.addEventListener("click", () => {
  // Add animation to clear button
  clearBtn.classList.add("clicked");
  setTimeout(() => clearBtn.classList.remove("clicked"), 300);
  
  // Clear chat with fade-out effect
  const messages = chatBox.querySelectorAll("p");
  messages.forEach((msg, index) => {
    setTimeout(() => {
      msg.style.opacity = "0";
      msg.style.transform = "translateY(-10px)";
      
      // Remove after animation completes
      setTimeout(() => msg.remove(), 300);
    }, index * 50);
  });
  
  // Reset storage and add empty state
  setTimeout(() => {
    localStorage.removeItem("mathHistory");
    
    // Add empty state back
    const emptyStateDiv = document.createElement("div");
    emptyStateDiv.className = "empty-state";
    emptyStateDiv.innerHTML = `
      <span>🧮</span>
      <p>Ask me any math question!</p>
    `;
    chatBox.appendChild(emptyStateDiv);
  }, messages.length * 50 + 300);
});

toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  
  // Animated icon change
  toggleBtn.style.transform = "rotate(180deg)";
  setTimeout(() => {
    toggleBtn.innerHTML = isDark 
      ? '<i class="fas fa-sun"></i>' 
      : '<i class="fas fa-moon"></i>';
    toggleBtn.style.transform = "rotate(0)";
  }, 150);
  
  localStorage.setItem("darkMode", isDark);
});

// Clear chat history on page load/refresh
window.addEventListener('load', () => {
  localStorage.removeItem("mathHistory");
  // Clear any existing messages
  chatBox.innerHTML = "";
  
  // Add empty state
  const emptyStateDiv = document.createElement("div");
  emptyStateDiv.className = "empty-state";
  emptyStateDiv.innerHTML = `
    <span>🧮</span>
    <p>Ask me any math question!</p>
  `;
  chatBox.appendChild(emptyStateDiv);
  
  // Send auto greeting
  sendAutoGreeting();
});

// History Persistence - keeping the function but we don't load history on refresh
function saveToHistory(entry) {
  const history = JSON.parse(localStorage.getItem("mathHistory")) || [];
  history.push(entry);
  localStorage.setItem("mathHistory", JSON.stringify(history));
}

// Handle input focus effects
input.addEventListener("focus", () => {
  form.classList.add("active");
});

input.addEventListener("blur", () => {
  form.classList.remove("active");
});

// Add some dynamic interactions
document.addEventListener("DOMContentLoaded", () => {
  // Initial load animation
  document.querySelector(".container").style.opacity = "0";
  document.querySelector(".container").style.transform = "translateY(20px)";
  
  setTimeout(() => {
    document.querySelector(".container").style.opacity = "1";
    document.querySelector(".container").style.transform = "translateY(0)";
    
    // Schedule first typing animation
    setTimeout(() => {
      scheduleTypingAnimation();
    }, 10000); // First one after 10 seconds
  }, 100);
  
  // Focus input after load
  setTimeout(() => {
    input.focus();
  }, 500);
});

// Add ripple effect to buttons
const buttons = document.querySelectorAll("button");
buttons.forEach(button => {
  button.addEventListener("click", function(e) {
    const ripple = document.createElement("span");
    ripple.classList.add("ripple");
    this.appendChild(ripple);
    
    const x = e.clientX - this.getBoundingClientRect().left;
    const y = e.clientY - this.getBoundingClientRect().top;
    
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    
    setTimeout(() => {
      ripple.remove();
    }, 600);
  });
});

// Trigger student typing animation when focus goes to input
input.addEventListener("focus", () => {
  if (Math.random() > 0.5) { // 50% chance to show typing when focus
    showTypingAnimation();
  }
});
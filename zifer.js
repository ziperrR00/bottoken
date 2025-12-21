// Inisialisasi variabel global
let currentImageUrl = '';

// DOM Elements
const generateBtn = document.getElementById('generateBtn');
const timeInput = document.getElementById('time');
const batteryInput = document.getElementById('battery');
const batterySlider = document.getElementById('batterySlider');
const carrierInput = document.getElementById('carrier');
const messageInput = document.getElementById('message');
const charCount = document.getElementById('charCount');
const resultPlaceholder = document.getElementById('resultPlaceholder');
const resultImageContainer = document.getElementById('resultImageContainer');
const resultImg = document.getElementById('resultImg');
const downloadBtn = document.getElementById('downloadBtn');
const copyBtn = document.getElementById('copyBtn');
const shareBtn = document.getElementById('shareBtn');
const newBtn = document.getElementById('newBtn');
const loadingModal = document.getElementById('loadingModal');
const resultSection = document.getElementById('resultSection');

// Format waktu otomatis
timeInput.addEventListener('input', function(e) {
  let value = e.target.value.replace(/\D/g, '');
  if (value.length > 2) {
    value = value.substring(0, 2) + ':' + value.substring(2, 4);
  }
  e.target.value = value;
});

// Sync battery input dengan slider
batteryInput.addEventListener('input', function() {
  const value = Math.min(100, Math.max(1, parseInt(this.value) || 1));
  this.value = value;
  batterySlider.value = value;
});

batterySlider.addEventListener('input', function() {
  batteryInput.value = this.value;
});

// Hitung karakter pesan
messageInput.addEventListener('input', function() {
  charCount.textContent = this.value.length;
  if (this.value.length > 500) {
    charCount.style.color = '#ff6b8b';
  } else if (this.value.length > 300) {
    charCount.style.color = '#ffa726';
  } else {
    charCount.style.color = '#4caf50';
  }
});

// Inisialisasi hitung karakter
charCount.textContent = messageInput.value.length;

// Validasi waktu
function validateTime(time) {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

// Show loading
function showLoading() {
  loadingModal.classList.add('active');
}

// Hide loading
function hideLoading() {
  loadingModal.classList.remove('active');
}

// Generate screenshot
async function generateQuote() {
  // Validasi input
  const time = timeInput.value.trim() || "18:00";
  const battery = batteryInput.value || "65";
  const carrier = carrierInput.value.trim() || "Indosat";
  let message = messageInput.value.trim() || "Halo, ini test";
  
  // Validasi waktu
  if (!validateTime(time)) {
    alert('Please enter a valid time format (HH:MM)');
    timeInput.focus();
    return;
  }
  
  // Validasi baterai
  if (battery < 1 || battery > 100) {
    alert('Battery percentage must be between 1 and 100');
    batteryInput.focus();
    return;
  }
  
  // Trim message jika terlalu panjang
  if (message.length > 1000) {
    message = message.substring(0, 1000);
    messageInput.value = message;
  }
  
  showLoading();
  
  try {
    // Encode parameters
    const encodedTime = encodeURIComponent(time);
    const encodedCarrier = encodeURIComponent(carrier);
    const encodedMessage = encodeURIComponent(message);
    
    // Build URL
    const baseUrl = 'https://brat.siputzx.my.id/iphone-quoted';
    const params = `?time=${encodedTime}&batteryPercentage=${battery}&carrierName=${encodedCarrier}&messageText=${encodedMessage}&emojiStyle=apple&theme=dark`;
    const url = baseUrl + params;
    
    // Set image source
    resultImg.src = url;
    
    // Wait for image to load
    await new Promise((resolve, reject) => {
      resultImg.onload = resolve;
      resultImg.onerror = reject;
      
      // Timeout setelah 15 detik
      setTimeout(() => reject(new Error('Image generation timeout')), 15000);
    });
    
    // Hide placeholder, show image
    resultPlaceholder.style.display = 'none';
    resultImageContainer.style.display = 'block';
    
    // Store current URL
    currentImageUrl = url;
    
    // Scroll ke hasil
    setTimeout(() => {
      resultSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);
    
    // Update UI state
    updateUIAfterGeneration();
    
  } catch (error) {
    console.error('Error generating image:', error);
    alert('Failed to generate image. Please check your connection and try again.');
  } finally {
    hideLoading();
  }
}

// Update UI setelah generate
function updateUIAfterGeneration() {
  // Enable action buttons
  downloadBtn.disabled = false;
  copyBtn.disabled = false;
  shareBtn.disabled = false;
}

// Download image
function downloadImage() {
  if (!currentImageUrl) return;
  
  const link = document.createElement('a');
  link.href = currentImageUrl;
  link.download = `iphone_screenshot_${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Feedback
  showNotification('Image downloaded successfully!');
}

// Copy image link
function copyLink() {
  if (!currentImageUrl) return;
  
  navigator.clipboard.writeText(currentImageUrl)
    .then(() => {
      showNotification('Link copied to clipboard!');
    })
    .catch(err => {
      console.error('Failed to copy:', err);
      showNotification('Failed to copy link');
    });
}

// Share image
async function shareImage() {
  if (!currentImageUrl) return;
  
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'iPhone Screenshot',
        text: 'Check out this iPhone screenshot I created!',
        url: currentImageUrl
      });
    } catch (error) {
      console.log('Sharing cancelled:', error);
    }
  } else {
    // Fallback: copy link
    copyLink();
  }
}

// Reset form untuk generasi baru
function newGeneration() {
  // Reset form values ke default
  timeInput.value = '18:00';
  batteryInput.value = '65';
  batterySlider.value = '65';
  carrierInput.value = 'Indosat';
  messageInput.value = 'Halo, ini test dari IQC Generator';
  charCount.textContent = messageInput.value.length;
  charCount.style.color = '#4caf50';
  
  // Reset result display
  resultPlaceholder.style.display = 'block';
  resultImageContainer.style.display = 'none';
  
  // Scroll ke atas
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show notification
function showNotification(message) {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(45deg, #9d4edd, #7b2cbf);
    color: white;
    padding: 15px 25px;
    border-radius: 10px;
    z-index: 1000;
    animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s;
    font-family: 'Poppins', sans-serif;
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
  `;
  
  // Add keyframes untuk animasi
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes fadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }
  `;
  document.head.appendChild(style);
  
  document.body.appendChild(notification);
  
  // Remove setelah 3 detik
  setTimeout(() => {
    notification.remove();
    style.remove();
  }, 3000);
}

// Initialize particles background
function initParticles() {
  const container = document.getElementById('particles');
  const particleCount = 80;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Random properties
    const size = Math.random() * 3 + 1;
    const posX = Math.random() * 100;
    const posY = Math.random() * 100;
    const delay = Math.random() * 5;
    const duration = Math.random() * 10 + 10;
    
    particle.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: rgba(157, 78, 221, ${Math.random() * 0.4 + 0.1});
      border-radius: 50%;
      left: ${posX}%;
      top: ${posY}%;
      animation: float ${duration}s ease-in-out ${delay}s infinite;
      box-shadow: 0 0 10px rgba(157, 78, 221, 0.5);
    `;
    
    container.appendChild(particle);
  }
  
  // Add float animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes float {
      0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.7; }
      25% { transform: translate(${Math.random() * 20 - 10}px, ${Math.random() * 20 - 10}px) scale(1.1); }
      50% { transform: translate(${Math.random() * 20 - 10}px, ${Math.random() * 20 - 10}px) scale(0.9); }
      75% { transform: translate(${Math.random() * 20 - 10}px, ${Math.random() * 20 - 10}px) scale(1.05); }
    }
  `;
  document.head.appendChild(style);
}

// Event Listeners
generateBtn.addEventListener('click', generateQuote);
downloadBtn.addEventListener('click', downloadImage);
copyBtn.addEventListener('click', copyLink);
shareBtn.addEventListener('click', shareImage);
newBtn.addEventListener('click', newGeneration);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + Enter untuk generate
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    generateQuote();
  }
  
  // Esc untuk close loading modal
  if (e.key === 'Escape') {
    hideLoading();
  }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  // Init particles
  initParticles();
  
  // Set initial char count
  charCount.textContent = messageInput.value.length;
  
  // Add auto-format untuk waktu pada page load
  if (!validateTime(timeInput.value) && timeInput.value) {
    timeInput.value = "18:00";
  }
  
  console.log('IQC iPhone Generator initialized successfully!');
});

// Error handling untuk image load
resultImg.addEventListener('error', () => {
  hideLoading();
  alert('Failed to load generated image. The server might be unavailable.');
});
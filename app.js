// COCA-COLA COMBINED ANIMATION & INTERACTION LOGIC

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // --- CONFIGURATION & STATES ---
  // ==========================================
  const totalFrames = 255;
  const frameImages = [];
  let loadedCount = 0;
  let currentFrameIndex = 0;
  let isLoaded = false;

  // Frame numbering naming: ezgif-frame-001.jpg
  const getFramePath = (index) => {
    const paddedIndex = index.toString().padStart(3, '0');
    return `frames/ezgif-frame-${paddedIndex}.jpg`;
  };

  // ==========================================
  // --- DOM ELEMENTS ---
  // ==========================================
  const loader = document.getElementById('loader');
  const progressBar = document.getElementById('progress-bar');
  const progressText = document.getElementById('progress-text');
  const canvas = document.getElementById('coke-canvas');
  const ctx = canvas.getContext('2d');
  const scrollSection = document.getElementById('scroll-section');

  // ==========================================
  // --- PRELOAD IMAGES ---
  // ==========================================
  function preloadImages() {
    return new Promise((resolve) => {
      for (let i = 1; i <= totalFrames; i++) {
        const img = new Image();
        img.src = getFramePath(i);
        
        img.onload = () => {
          handleImageLoaded();
          if (loadedCount === totalFrames) {
            resolve();
          }
        };

        img.onerror = () => {
          console.warn(`Failed to load frame: ${i}`);
          handleImageLoaded();
          if (loadedCount === totalFrames) {
            resolve();
          }
        };

        frameImages.push(img);
      }
    });
  }

  function handleImageLoaded() {
    loadedCount++;
    const percent = Math.min(100, Math.round((loadedCount / totalFrames) * 100));
    progressBar.style.width = `${percent}%`;
    progressText.innerText = `${percent}% Loaded`;
  }

  // ==========================================
  // --- CANVAS RENDERING ---
  // ==========================================
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Draw current frame immediately on resize
    if (isLoaded) {
      drawFrame(currentFrameIndex);
    }
  }

  function drawFrame(index) {
    if (!frameImages[index]) return;

    const img = frameImages[index];
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Calculate aspect ratio (equivalent to object-fit: cover)
    const imgWidth = img.naturalWidth || img.width || 1280;
    const imgHeight = img.naturalHeight || img.height || 720;
    
    const ratio = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
    
    const newWidth = imgWidth * ratio;
    const newHeight = imgHeight * ratio;
    
    const x = (canvasWidth - newWidth) / 2;
    const y = (canvasHeight - newHeight) / 2;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, x, y, newWidth, newHeight);
  }

  // ==========================================
  // --- SCROLL ANIMATION DRIVER ---
  // ==========================================
  let tick = false;

  function onScroll() {
    if (!isLoaded) return;
    
    if (!tick) {
      requestAnimationFrame(() => {
        updateScrollAnimation();
        tick = false;
      });
      tick = true;
    }
  }

  function updateScrollAnimation() {
    const rect = scrollSection.getBoundingClientRect();
    const scrollTop = -rect.top;
    const scrollHeight = rect.height - window.innerHeight;
    
    // Determine scroll percentage (0 to 1) inside scroll section
    let scrollFraction = scrollTop / scrollHeight;
    scrollFraction = Math.max(0, Math.min(1, scrollFraction));

    // Map scroll percentage to frame index
    const frameIndex = Math.min(
      totalFrames - 1,
      Math.floor(scrollFraction * totalFrames)
    );

    // Only redraw if the frame index has changed
    if (frameIndex !== currentFrameIndex) {
      currentFrameIndex = frameIndex;
      drawFrame(currentFrameIndex);
    }

    // Trigger narrative transitions based on scroll milestones
    updateNarratives(scrollFraction);
  }

  // Narrative triggers mapping scroll fractions
  const narratives = [
    { el: document.getElementById('narrative-1'), start: 0.05, end: 0.25 },
    { el: document.getElementById('narrative-2'), start: 0.30, end: 0.50 },
    { el: document.getElementById('narrative-3'), start: 0.55, end: 0.75 },
    { el: document.getElementById('narrative-4'), start: 0.80, end: 0.98 },
  ];

  function updateNarratives(scrollFraction) {
    narratives.forEach(({ el, start, end }) => {
      if (el) {
        if (scrollFraction >= start && scrollFraction <= end) {
          el.classList.add('active');
        } else {
          el.classList.remove('active');
        }
      }
    });
  }

  // ==========================================
  // --- INITIALIZE CANVAS & LISTENERS ---
  // ==========================================
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('scroll', onScroll);

  preloadImages().then(() => {
    isLoaded = true;
    
    // Initial size and frame render
    resizeCanvas();
    drawFrame(0);

    // Elegant fade out of loader screen
    setTimeout(() => {
      loader.classList.add('fade-out');
    }, 600);
  });

  // ==========================================
  // --- ORIGINAL PAGE INTERACTION SCRIPTS ---
  // ==========================================

  // 1. Intersection Observer for scroll reveal animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));

  // 2. Smooth scroll for navigation hash links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      
      const targetId = this.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });

  // 3. Parallax effect on the Hero can image on mouse movement
  window.addEventListener('mousemove', (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
    const heroImg = document.querySelector('header img');
    if (heroImg) {
      heroImg.style.transform = `translate(${moveX}px, ${moveY}px) rotate(${moveX * 0.2}deg)`;
    }
  });
});

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCustomCursor();
    init3DParticles();
    init3DTilt();
    initScrollReveal();
});

/* ==========================================
   1. THEME CONTROLLER
   ========================================== */
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;
    
    // Default to dark mode if no preference is saved
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

/* ==========================================
   2. CUSTOM CURSOR
   ========================================== */
function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const dot = document.querySelector('.custom-cursor-dot');
    
    if (!cursor || !dot) return;

    let mouseX = 0, mouseY = 0; // Actual mouse position
    let cursorX = 0, cursorY = 0; // Lerped position for smooth lag
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Immediate dot update
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });
    
    // Custom cursor lagging circle
    function animateCursor() {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;
        
        // Linear interpolation (lerp) for smooth lag
        cursorX += dx * 0.15;
        cursorY += dy * 0.15;
        
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();
    
    // Add hover states for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .project-card, .contact-card, .theme-toggle-btn');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.width = '40px';
            cursor.style.height = '40px';
            cursor.style.backgroundColor = 'rgba(var(--accent-rgb), 0.1)';
            cursor.style.borderColor = 'transparent';
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.style.width = '20px';
            cursor.style.height = '20px';
            cursor.style.backgroundColor = 'transparent';
            cursor.style.borderColor = 'var(--accent)';
        });
    });
}

/* ==========================================
   3. 3D PARTICLE NETWORK ENGINE
   ========================================== */
function init3DParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    let particles = [];
    const particleCount = Math.min(60, Math.floor((width * height) / 25000)); // Adaptive particle count
    const focalLength = 300; // Focal length for 3D projection
    
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    
    // Rotation angles
    let angleX = 0.001;
    let angleY = 0.001;
    
    // Resize handler
    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });
    
    window.addEventListener('mousemove', (e) => {
        // Normalize mouse pos from -1 to 1 relative to center
        mouse.targetX = (e.clientX - width / 2) / (width / 2);
        mouse.targetY = (e.clientY - height / 2) / (height / 2);
    });
    
    class Particle3D {
        constructor() {
            this.reset();
        }
        
        reset() {
            // Random point in a sphere
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = 200 + Math.random() * 250; // Radius
            
            this.x = r * Math.sin(phi) * Math.cos(theta);
            this.y = r * Math.sin(phi) * Math.sin(theta);
            this.z = r * Math.cos(phi);
            
            this.baseSize = 1.5 + Math.random() * 2;
        }
        
        rotateX(angle) {
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const y1 = this.y * cos - this.z * sin;
            const z1 = this.z * cos + this.y * sin;
            this.y = y1;
            this.z = z1;
        }
        
        rotateY(angle) {
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const x1 = this.x * cos - this.z * sin;
            const z1 = this.z * cos + this.x * sin;
            this.x = x1;
            this.z = z1;
        }
        
        project() {
            // Perspective divide projection
            // Make sure z is offset from camera
            const zOffset = this.z + 500;
            if (zOffset <= 0) return null;
            
            const scale = focalLength / zOffset;
            const projX = this.x * scale + width / 2;
            const projY = this.y * scale + height / 2;
            const projSize = this.baseSize * scale;
            
            return {
                x: projX,
                y: projY,
                size: projSize,
                depth: zOffset // used for alpha mapping
            };
        }
    }
    
    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle3D());
    }
    
    function draw() {
        ctx.clearRect(0, 0, width, height);
        
        // Interpolate mouse movement for smooth acceleration
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;
        
        // Dynamically adjust rotation speed based on mouse
        const currentAngleX = angleX + mouse.y * 0.005;
        const currentAngleY = angleY + mouse.x * 0.005;
        
        const projectedParticles = [];
        
        // Rotate and project particles
        particles.forEach(p => {
            p.rotateX(currentAngleX);
            p.rotateY(currentAngleY);
            
            // Add subtle drift based on scroll
            p.y += Math.sin(Date.now() * 0.0005 + p.x) * 0.05;
            
            const proj = p.project();
            if (proj && proj.x >= 0 && proj.x <= width && proj.y >= 0 && proj.y <= height) {
                projectedParticles.push(proj);
            }
        });
        
        // Sort by depth for correct layered drawing (painters algorithm)
        projectedParticles.sort((a, b) => b.depth - a.depth);
        
        // Fetch current B&W colors dynamically
        const isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
        const colorBase = isLightTheme ? 0 : 255;
        
        // Draw connections
        ctx.lineWidth = 0.5;
        for (let i = 0; i < projectedParticles.length; i++) {
            const p1 = projectedParticles[i];
            
            for (let j = i + 1; j < projectedParticles.length; j++) {
                const p2 = projectedParticles[j];
                
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                // Maximum distance to draw connection lines
                const maxDist = 120;
                if (dist < maxDist) {
                    const depthFactor = 1 - (p1.depth + p2.depth) / 2000;
                    const alpha = (1 - dist / maxDist) * 0.12 * Math.max(0, depthFactor);
                    
                    ctx.strokeStyle = `rgba(${colorBase}, ${colorBase}, ${colorBase}, ${alpha})`;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }
        
        // Draw particles
        projectedParticles.forEach(p => {
            const depthFactor = 1 - p.depth / 1000;
            const alpha = Math.max(0.1, depthFactor * 0.6);
            ctx.fillStyle = `rgba(${colorBase}, ${colorBase}, ${colorBase}, ${alpha})`;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        requestAnimationFrame(draw);
    }
    
    draw();
}

/* ==========================================
   4. 3D PROJECT CARD TILT ENGINE
   ========================================== */
function init3DTilt() {
    const cards = document.querySelectorAll('.project-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            
            // Mouse coordinates relative to card
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Set variables for highlight spotlight gradient in CSS
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
            
            // Calculate 3D tilt
            const width = rect.width;
            const height = rect.height;
            
            // Normalize coordinates between -0.5 and 0.5
            const xVal = (x / width) - 0.5;
            const yVal = (y / height) - 0.5;
            
            // Calculate rotation degrees (up to 12 degrees rotation)
            const rotX = -(yVal * 12).toFixed(2);
            const rotY = (xVal * 12).toFixed(2);
            
            card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            // Smoothly reset transformations
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });
}

/* ==========================================
   5. SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };
    
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve once revealed
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    reveals.forEach((el, index) => {
        // Stagger transitions slightly
        el.style.transitionDelay = `${(index % 3) * 0.1}s`;
        observer.observe(el);
    });
    
    // Add scroll tracking to update active navigation item
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('nav a');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - 150) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });
}

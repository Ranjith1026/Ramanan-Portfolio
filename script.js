document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. MOBILE NAVIGATION TOGGLE
    // ==========================================
    const mobileToggle = document.getElementById('mobile-toggle');
    const sidebar = document.getElementById('sidebar');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('open');
            sidebar.classList.toggle('open');
        });

        // Close sidebar when clicking links on mobile
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('open');
                sidebar.classList.remove('open');
            });
        });
    }

    // ==========================================
    // 2. CANVAS PARTICLE SYSTEM (Interactive Background)
    // ==========================================
    const canvas = document.getElementById('canvas-bg');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particlesArray = [];
        let mouse = {
            x: null,
            y: null,
            radius: 100
        };

        // Resize Canvas
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Track Mouse Move
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.x;
            mouse.y = e.y;
        });

        // Clear Mouse Track on Leave
        window.addEventListener('mouseout', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Particle Class
        class Particle {
            constructor(x, y) {
                this.x = x || Math.random() * canvas.width;
                this.y = y || Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.4 - 0.2;
                this.speedY = Math.random() * 0.4 - 0.2;
                this.color = Math.random() > 0.5 ? '#9d4edd' : '#00f5d4'; // purple or cyan
                this.baseOpacity = Math.random() * 0.4 + 0.15;
                this.opacity = this.baseOpacity;
            }

            update() {
                // Move particle
                this.x += this.speedX;
                this.y += this.speedY;

                // Bounce off edges
                if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
                if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;

                // Interactive Mouse Effect
                if (mouse.x !== null && mouse.y !== null) {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < mouse.radius) {
                        // Push away slightly
                        const force = (mouse.radius - distance) / mouse.radius;
                        this.x -= dx / distance * force * 1.5;
                        this.y -= dy / distance * force * 1.5;
                        this.opacity = Math.min(0.8, this.baseOpacity + force * 0.4);
                    } else {
                        if (this.opacity > this.baseOpacity) {
                            this.opacity -= 0.01;
                        }
                    }
                }
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.opacity;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 4;
                ctx.shadowColor = this.color;
                ctx.fill();
                ctx.restore();
            }
        }

        // Initialize Particle Array
        function initParticles() {
            particlesArray = [];
            // Particle count proportional to screen size
            const count = Math.floor((canvas.width * canvas.height) / 12000);
            for (let i = 0; i < Math.min(count, 150); i++) {
                particlesArray.push(new Particle());
            }
        }
        initParticles();
        window.addEventListener('resize', initParticles);

        // Draw Lines Connecting Particles
        function connectParticles() {
            const maxDistance = 120;
            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a + 1; b < particlesArray.length; b++) {
                    let dx = particlesArray[a].x - particlesArray[b].x;
                    let dy = particlesArray[a].y - particlesArray[b].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < maxDistance) {
                        // Connect points close to each other
                        let opacity = (1 - (distance / maxDistance)) * 0.12;
                        ctx.strokeStyle = `rgba(157, 78, 221, ${opacity})`;
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        // Animation Loop
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Subtle ambient backdrop
            ctx.fillStyle = 'rgba(10, 8, 19, 1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            particlesArray.forEach(p => {
                p.update();
                p.draw();
            });
            connectParticles();
            requestAnimationFrame(animate);
        }
        animate();
    }

    // ==========================================
    // 3. TYPED TEXT EFFECT (Hero Section)
    // ==========================================
    const typedTextSpan = document.getElementById('typed-text');
    if (typedTextSpan) {
        const words = ["Cloud DevOps Architect", "Kubernetes Specialist", "IaC Automator", "CI/CD Pipeline Engineer"];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function type() {
            const currentWord = words[wordIndex];
            if (isDeleting) {
                // Delete characters
                typedTextSpan.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
            } else {
                // Type characters
                typedTextSpan.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
            }

            let typingSpeed = isDeleting ? 40 : 80;

            if (!isDeleting && charIndex === currentWord.length) {
                // Pause at the end of the full word
                typingSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                // Go to next word
                wordIndex = (wordIndex + 1) % words.length;
                typingSpeed = 500;
            }

            setTimeout(type, typingSpeed);
        }

        // Initial delay before typing starts
        setTimeout(type, 1000);
    }

    // ==========================================
    // 4. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');
    
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    
                    // Trigger Skill Bar Fill Animation when skills category is revealed
                    if (entry.target.classList.contains('skills-category')) {
                        const fills = entry.target.querySelectorAll('.skill-fill');
                        fills.forEach(fill => {
                            const percent = fill.getAttribute('data-percentage');
                            fill.style.width = percent;
                        });
                    }
                    
                    // Unobserve to run animation only once
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    }

    // Add wrapper reveal to timeline cards and education cards for better triggers
    const timelineItems = document.querySelectorAll('.timeline-item');
    const educationCards = document.querySelectorAll('.education-card');
    const projectCards = document.querySelectorAll('.project-card');
    const skillCategories = document.querySelectorAll('.skills-category');

    const basicObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Specific action for skill bars
                if (entry.target.classList.contains('skills-category')) {
                    const fills = entry.target.querySelectorAll('.skill-fill');
                    fills.forEach(fill => {
                        const percent = fill.getAttribute('data-percentage');
                        fill.style.width = percent;
                    });
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    timelineItems.forEach(item => basicObserver.observe(item));
    educationCards.forEach(card => basicObserver.observe(card));
    projectCards.forEach(card => basicObserver.observe(card));
    skillCategories.forEach(cat => basicObserver.observe(cat));

    // ==========================================
    // 5. ACTIVE MENU ITEM TRACKING (Scrollspy)
    // ==========================================
    const sections = document.querySelectorAll('section');
    
    if (sections.length > 0) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-20% 0px -50% 0px'
        });

        sections.forEach(sec => navObserver.observe(sec));
    }

    // ==========================================
    // 6. PORTFOLIO FILTERING SYSTEM
    // ==========================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active tab button style
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                // Filter cards with animations
                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filterValue === 'all' || category === filterValue) {
                        card.style.display = 'flex';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.85)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 400); // match transition duration
                    }
                });
            });
        });
    }

    // ==========================================
    // 7. CONTACT FORM INTERACTION & TELEMETRY
    // ==========================================
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm && submitBtn && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Visual loading state
            submitBtn.disabled = true;
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.innerHTML = `<span>Sending...</span> <i class="fas fa-spinner fa-spin"></i>`;
            formFeedback.className = 'form-feedback';
            formFeedback.textContent = '';

            // Simulate server connection (1.5 seconds latency)
            setTimeout(() => {
                // Success state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                formFeedback.className = 'form-feedback success';
                formFeedback.innerHTML = `<i class="fas fa-check-circle"></i> Message sent successfully! I'll get back to you soon.`;
                
                // Clear form fields
                contactForm.reset();

                // Clear success message after 5 seconds
                setTimeout(() => {
                    formFeedback.style.opacity = '0';
                    setTimeout(() => {
                        formFeedback.textContent = '';
                        formFeedback.style.opacity = '1';
                    }, 500);
                }, 5000);
            }, 1500);
        });
    }

    // ==========================================
    // 8. CLIPBOARD DYNAMIC FEEDBACK
    // ==========================================
    const emailCard = document.getElementById('email-card');
    if (emailCard) {
        emailCard.addEventListener('click', () => {
            const email = emailCard.getAttribute('data-clipboard');
            const tooltip = emailCard.querySelector('.copy-tooltip');

            // Copy using Clipboard API
            navigator.clipboard.writeText(email).then(() => {
                if (tooltip) {
                    const originalText = tooltip.textContent;
                    tooltip.textContent = 'Copied!';
                    tooltip.style.background = '#00f5d4';
                    tooltip.style.color = '#0a0813';
                    
                    // Reset tooltip after 2 seconds
                    setTimeout(() => {
                        tooltip.textContent = originalText;
                        tooltip.style.background = '';
                        tooltip.style.color = '';
                    }, 2000);
                }
            }).catch(err => {
                console.error('Could not copy text: ', err);
            });
        });
    }
});

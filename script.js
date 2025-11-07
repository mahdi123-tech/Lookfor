// script.js - handles particles, canvas animation, form submission, scroll animations

document.addEventListener('DOMContentLoaded', () => {
    // Particles
    const particlesContainer = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = (Math.random() * 10) + 's';
        particle.style.animationDuration = (Math.random() * 8 + 6) + 's';
        particle.style.opacity = (Math.random() * 0.8).toString();
        particlesContainer.appendChild(particle);
    }

    // Canvas 2D Neural Network Visualization with DPR support
    const canvas = document.getElementById('spline-canvas');
    const ctx = canvas.getContext ? canvas.getContext('2d') : null;

    if (!ctx) {
        console.warn('2D canvas not supported in this browser.');
    } else {
        const nodes = [];

        class Node {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.vx = (Math.random() - 0.5) * 0.6;
                this.vy = (Math.random() - 0.5) * 0.6;
            }

            update(width, height) {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
                ctx.fillStyle = '#667eea';
                ctx.fill();
            }
        }

        function createNodes(n = 50) {
            nodes.length = 0;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            for (let i = 0; i < n; i++) {
                nodes.push(new Node(Math.random() * w, Math.random() * h));
            }
        }

        function resizeCanvas() {
            const dpr = window.devicePixelRatio || 1;
            const cssW = canvas.clientWidth || parseInt(getComputedStyle(canvas).width, 10);
            const cssH = canvas.clientHeight || parseInt(getComputedStyle(canvas).height, 10);
            canvas.width = Math.max(1, Math.round(cssW * dpr));
            canvas.height = Math.max(1, Math.round(cssH * dpr));
            // scale drawing to CSS pixels
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            // Clamp nodes to new bounds
            nodes.forEach(node => {
                node.x = Math.max(0, Math.min(cssW, node.x));
                node.y = Math.max(0, Math.min(cssH, node.y));
            });
        }

        // Initialize sizes and nodes
        resizeCanvas();
        createNodes(50);
        window.addEventListener('resize', () => {
            resizeCanvas();
            // Optionally re-create nodes if large change
            // createNodes(50);
        });

        function animate() {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            ctx.clearRect(0, 0, w, h);

            // Draw connections
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 150) {
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.strokeStyle = `rgba(102, 126, 234, ${1 - distance / 150})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            // Update and draw nodes
            nodes.forEach(node => {
                node.update(w, h);
                node.draw();
            });

            requestAnimationFrame(animate);
        }

        animate();
    }

    // Smooth scrolling for internal anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // Only handle if the anchor links to an element on the current page
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    // Update focus for better accessibility
                    target.setAttribute('tabindex', '-1');
                    target.focus({ preventScroll: true });
                }
            }
        });
    });

    // Toast helper
    const toast = document.getElementById('toast');
    function showToast(msg, ms = 3000) {
        toast.textContent = msg;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
        toast.style.pointerEvents = 'auto';
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            toast.style.pointerEvents = 'none';
        }, ms);
    }

    // Form submission - open Gmail compose with data
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('userName').value.trim();
            const email = document.getElementById('userEmail').value.trim();
            const message = document.getElementById('userMessage').value.trim();

            const subject = encodeURIComponent(`Portfolio Contact from ${name || 'Guest'}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);

            const mailtoLink = `https://mail.google.com/mail/?view=cm&fs=1&to=louatimahdi390@gmail.com&su=${subject}&body=${body}`;
            // Open Gmail compose in a new tab
            window.open(mailtoLink, '_blank', 'noopener,noreferrer');

            // Non-blocking notification and reset
            showToast('Opening Gmail compose window — redirecting you now...');
            contactForm.reset();
        });
    }

    // Scroll reveal animations (IntersectionObserver)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.skill-card, .timeline-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});
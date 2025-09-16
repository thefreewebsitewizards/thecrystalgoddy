// Netflix-Inspired JavaScript Functionality

// Global variables
let currentCarouselIndex = {
    film: 0,
    acting: 0
};

const carouselItemWidth = 250;
const carouselGap = 16;
const itemsPerView = {
    desktop: 4,
    tablet: 3,
    mobile: 2
};

// Utility Functions
function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function getViewportWidth() {
    return window.innerWidth || document.documentElement.clientWidth;
}

function getItemsPerView() {
    const width = getViewportWidth();
    if (width <= 480) return itemsPerView.mobile;
    if (width <= 768) return itemsPerView.tablet;
    return itemsPerView.desktop;
}

// Smooth Scrolling
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const navHeight = document.querySelector('.navbar').offsetHeight;
        const targetPosition = section.offsetTop - navHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

// Navbar Scroll Effects
function handleNavbarScroll() {
    const navbar = document.getElementById('navbar');
    const scrolled = window.pageYOffset > 50;
    
    if (scrolled) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

// Mobile Menu Toggle
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// Carousel Functionality
class NetflixCarousel {
    constructor(carouselId, prevBtnId, nextBtnId, type) {
        this.carousel = document.getElementById(carouselId);
        this.prevBtn = document.getElementById(prevBtnId);
        this.nextBtn = document.getElementById(nextBtnId);
        this.type = type;
        this.items = this.carousel.querySelectorAll('.carousel-item');
        this.totalItems = this.items.length;
        this.currentIndex = 0;
        
        this.init();
    }
    
    init() {
        if (!this.carousel || !this.prevBtn || !this.nextBtn) return;
        
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());
        
        // Touch/swipe support for mobile
        this.initTouchSupport();
        
        // Update carousel on resize
        window.addEventListener('resize', debounce(() => this.updateCarousel(), 250));
        
        this.updateCarousel();
    }
    
    prev() {
        const itemsPerView = getItemsPerView();
        
        // For endless carousel - when at the beginning, go to the end
        if (this.currentIndex === 0) {
            this.currentIndex = Math.max(0, this.totalItems - itemsPerView);
        } else {
            this.currentIndex = Math.max(0, this.currentIndex - itemsPerView);
        }
        
        this.updateCarousel();
    }
    
    next() {
        const itemsPerView = getItemsPerView();
        const maxIndex = Math.max(0, this.totalItems - itemsPerView);
        
        // For endless carousel - when at the end, go to the beginning
        if (this.currentIndex >= maxIndex) {
            this.currentIndex = 0;
        } else {
            this.currentIndex = Math.min(maxIndex, this.currentIndex + itemsPerView);
        }
        
        this.updateCarousel();
    }
    
    updateCarousel() {
        const itemsPerView = getItemsPerView();
        const translateX = -(this.currentIndex * (carouselItemWidth + carouselGap));
        
        this.carousel.style.transform = `translateX(${translateX}px)`;
        
        // For endless carousel - buttons are always enabled
        this.prevBtn.style.opacity = '1';
        this.nextBtn.style.opacity = '1';
    }
    
    initTouchSupport() {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        
        this.carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        });
        
        this.carousel.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentX = e.touches[0].clientX;
        });
        
        this.carousel.addEventListener('touchend', () => {
            if (!isDragging) return;
            
            const diffX = startX - currentX;
            const threshold = 50;
            
            if (Math.abs(diffX) > threshold) {
                if (diffX > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
            
            isDragging = false;
        });
    }
}

// Scroll Animations
function initScrollAnimations() {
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
    
    // Observe elements for fade-in animation
    const animatedElements = document.querySelectorAll('.section-title, .featured-item, .carousel-item, .about-story, .gallery-item, .contact-info, .contact-form');
    
    animatedElements.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// Lightbox Gallery
class LightboxGallery {
    constructor() {
        this.lightbox = document.getElementById('lightbox');
        this.lightboxVideo = this.lightbox.querySelector('.lightbox-video');
        this.closeBtn = this.lightbox.querySelector('.lightbox-close');
        this.currentIndex = 0;
        this.videos = [
            'assets/bts1.mp4',
            'assets/bts2.mp4',
            'assets/bts3.mp4'
        ];
        this.videoTitles = [
            'Behind the Scenes - BTS Video 1',
            'Behind the Scenes - BTS Video 2', 
            'Behind the Scenes - BTS Video 3'
        ];
        
        this.init();
    }
    
    init() {
        if (!this.lightbox) return;
        
        this.closeBtn.addEventListener('click', () => this.close());
        this.lightbox.addEventListener('click', (e) => {
            if (e.target === this.lightbox) this.close();
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.lightbox.style.display === 'flex') {
                if (e.key === 'Escape') this.close();
                if (e.key === 'ArrowLeft') this.prev();
                if (e.key === 'ArrowRight') this.next();
            }
        });
    }
    
    open(index) {
        this.currentIndex = index;
        this.updateVideo();
        this.lightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    close() {
        this.lightbox.style.display = 'none';
        document.body.style.overflow = 'auto';
        // Pause the video when closing
        this.lightboxVideo.pause();
    }
    
    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.videos.length) % this.videos.length;
        this.updateVideo();
    }
    
    next() {
        this.currentIndex = (this.currentIndex + 1) % this.videos.length;
        this.updateVideo();
    }
    
    updateVideo() {
        const videoSrc = this.videos[this.currentIndex];
        this.lightboxVideo.querySelector('source').src = videoSrc;
        this.lightboxVideo.load(); // Reload the video element
    }
}

// Global lightbox instance
let lightboxGallery;

// Global function for opening lightbox (called from HTML)
function openLightbox(index) {
    if (lightboxGallery) {
        lightboxGallery.open(index);
    }
}

function closeLightbox() {
    if (lightboxGallery) {
        lightboxGallery.close();
    }
}

// Hero Title Typing Effect
function initHeroTypingEffect() {
    const heroTitle = document.querySelector('.hero-title');
    if (!heroTitle) return;
    
    const text = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.borderRight = '3px solid #e50914';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            heroTitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        } else {
            // Remove cursor after typing is complete
            setTimeout(() => {
                heroTitle.style.borderRight = 'none';
            }, 1000);
        }
    };
    
    // Start typing effect after a delay
    setTimeout(typeWriter, 1000);
}

// Parallax Effect for Hero Section
function initParallaxEffect() {
    const hero = document.querySelector('.hero');
    const heroBackground = document.querySelector('.hero-background');
    
    if (!hero || !heroBackground) return;
    
    const handleParallax = throttle(() => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        if (scrolled < window.innerHeight) {
            heroBackground.style.transform = `translateY(${rate}px)`;
        }
    }, 16);
    
    window.addEventListener('scroll', handleParallax);
}

// Mouse Movement Parallax for Cards
function initMouseParallax() {
    const cards = document.querySelectorAll('.featured-item, .carousel-item, .gallery-item');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        });
    });
}

// Contact Form Handling
function initContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Simulate form submission
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<span class="btn-icon">⏳</span> Sending...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            submitBtn.innerHTML = '<span class="btn-icon">✅</span> Message Sent!';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                form.reset();
            }, 2000);
        }, 1500);
    });
}

// Netflix-style Loading Animation
function showLoadingAnimation() {
    const loader = document.createElement('div');
    loader.className = 'netflix-loader';
    loader.innerHTML = `
        <div class="loader-content">
            <div class="loader-logo">CRYSTAL GODDY</div>
            <div class="loader-bar">
                <div class="loader-progress"></div>
            </div>
        </div>
    `;
    
    // Add loader styles
    const loaderStyles = `
        .netflix-loader {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #0a0a0a;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            transition: opacity 0.5s ease;
        }
        .loader-content {
            text-align: center;
        }
        .loader-logo {
            font-family: 'Bebas Neue', cursive;
            font-size: 3rem;
            color: #e50914;
            margin-bottom: 2rem;
            letter-spacing: 4px;
        }
        .loader-bar {
            width: 300px;
            height: 4px;
            background: #333;
            border-radius: 2px;
            overflow: hidden;
        }
        .loader-progress {
            width: 0;
            height: 100%;
            background: linear-gradient(90deg, #e50914, #ff6b6b);
            border-radius: 2px;
            animation: loadProgress 2s ease-in-out;
        }
        @keyframes loadProgress {
            0% { width: 0; }
            100% { width: 100%; }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = loaderStyles;
    document.head.appendChild(styleSheet);
    
    document.body.appendChild(loader);
    
    // Remove loader after animation
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(loader);
            document.head.removeChild(styleSheet);
        }, 500);
    }, 2000);
}

// Performance Optimization
function optimizeImages() {
    // Lazy loading for background images
    const imageElements = document.querySelectorAll('.featured-image, .project-poster, .gallery-image, .profile-image');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                // In a real implementation, you would load actual images here
                element.classList.add('loaded');
                imageObserver.unobserve(element);
            }
        });
    });
    
    imageElements.forEach(img => imageObserver.observe(img));
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Show loading animation
    showLoadingAnimation();
    
    // Initialize core functionality
    setTimeout(() => {
        initMobileMenu();
        initScrollAnimations();
        initContactForm();
        initVideoControls(); // Initialize video controls
        optimizeImages();
        
        // Initialize carousels
        new NetflixCarousel('filmCarousel', 'prevBtn', 'nextBtn', 'film');
        new NetflixCarousel('actingCarousel', 'actingPrevBtn', 'actingNextBtn', 'acting');
        
        // Initialize lightbox
        lightboxGallery = new LightboxGallery();
        
        // Initialize effects
        initHeroTypingEffect();
        initParallaxEffect();
        initMouseParallax();
        
        // Add scroll event listeners
        window.addEventListener('scroll', throttle(handleNavbarScroll, 16));
        
        // Add smooth scrolling to all anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                scrollToSection(targetId);
            });
        });
        
        console.log('🎬 Netflix-inspired website loaded successfully!');
    }, 100);
});

// Handle page visibility changes for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause animations when page is not visible
        document.body.style.animationPlayState = 'paused';
    } else {
        // Resume animations when page becomes visible
        document.body.style.animationPlayState = 'running';
    }
});

// Export functions for global access
// Video Control Functions
function toggleVideo(videoId) {
    const video = document.getElementById(videoId);
    const playButton = video.parentElement.querySelector('.play-button');
    const playIcon = playButton.querySelector('.play-icon');
    const pauseIcons = playButton.querySelectorAll('.pause-icon');
    
    if (video.paused) {
        // Pause all other videos first
        const allVideos = document.querySelectorAll('.gallery-video');
        allVideos.forEach(v => {
            if (v !== video) {
                v.pause();
                const otherPlayButton = v.parentElement.querySelector('.play-button');
                if (otherPlayButton) {
                    // Reset other buttons to play state
                    otherPlayButton.setAttribute('data-state', 'play');
                    const otherPlayIcon = otherPlayButton.querySelector('.play-icon');
                    const otherPauseIcons = otherPlayButton.querySelectorAll('.pause-icon');
                    if (otherPlayIcon) otherPlayIcon.style.display = 'block';
                    otherPauseIcons.forEach(icon => icon.style.display = 'none');
                }
            }
        });
        
        // Play the selected video and show pause button
        video.play();
        playButton.setAttribute('data-state', 'pause');
        if (playIcon) playIcon.style.display = 'none';
        pauseIcons.forEach(icon => icon.style.display = 'block');
    } else {
        // Pause the video and show play button
        video.pause();
        playButton.setAttribute('data-state', 'play');
        if (playIcon) playIcon.style.display = 'block';
        pauseIcons.forEach(icon => icon.style.display = 'none');
    }
}

// Add event listeners for video ended event
function initVideoControls() {
    const videos = document.querySelectorAll('.gallery-video');
    videos.forEach(video => {
        video.addEventListener('ended', () => {
            const playButton = video.parentElement.querySelector('.play-button');
            const playIcon = playButton.querySelector('.play-icon');
            const pauseIcons = playButton.querySelectorAll('.pause-icon');
            
            if (playButton) {
                // Reset to play state when video ends
                playButton.setAttribute('data-state', 'play');
                if (playIcon) playIcon.style.display = 'block';
                pauseIcons.forEach(icon => icon.style.display = 'none');
            }
        });
        
        video.addEventListener('pause', () => {
            const playButton = video.parentElement.querySelector('.play-button');
            const playIcon = playButton.querySelector('.play-icon');
            const pauseIcons = playButton.querySelectorAll('.pause-icon');
            
            if (playButton && video.currentTime < video.duration) {
                // Reset to play state when video is paused (but not ended)
                playButton.setAttribute('data-state', 'play');
                if (playIcon) playIcon.style.display = 'block';
                pauseIcons.forEach(icon => icon.style.display = 'none');
            }
        });
    });
}

window.scrollToSection = scrollToSection;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
window.toggleVideo = toggleVideo;
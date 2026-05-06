document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       PRELOADER & WHATSAPP TOOLTIP
       ========================================================================== */
    const preloader = document.getElementById('preloader');
    const whatsappTooltip = document.querySelector('.whatsapp-tooltip');
    
    // Hide preloader after a max of 1.5s or on load
    const hidePreloader = () => {
        if (!preloader.classList.contains('hidden')) {
            preloader.classList.add('hidden');
            
            // Fade out WhatsApp tooltip after 5 seconds of loading
            setTimeout(() => {
                if(whatsappTooltip) whatsappTooltip.classList.add('fade-out');
            }, 5000);
        }
    };
    
    window.addEventListener('load', hidePreloader);
    setTimeout(hidePreloader, 1500); // Fallback


    /* ==========================================================================
       STICKY HEADER
       ========================================================================== */
    const header = document.getElementById('header');
    
    const checkScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', checkScroll);
    checkScroll(); // Check on init


    /* ==========================================================================
       MOBILE MENU
       ========================================================================== */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    
    const toggleMenu = () => {
        mobileMenuBtn.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    };
    
    mobileMenuBtn.addEventListener('click', toggleMenu);
    
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });


    /* ==========================================================================
       SCROLL REVEAL ANIMATIONS
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Apply optional delay
                const delay = entry.target.style.getPropertyValue('--delay');
                if (delay) {
                    entry.target.style.transitionDelay = delay;
                }
                
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);
    
    revealElements.forEach(el => revealObserver.observe(el));


    /* ==========================================================================
       TESTIMONIALS CAROUSEL
       ========================================================================== */
    const track = document.getElementById('testimonial-track');
    const slides = Array.from(document.querySelectorAll('.carousel-slide'));
    const nextBtn = document.getElementById('carousel-next');
    const prevBtn = document.getElementById('carousel-prev');
    const dotsContainer = document.getElementById('carousel-dots');
    
    if (track && slides.length > 0) {
        let currentIndex = 0;
        let autoplayInterval;
        
        // Create dots
        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('dot');
            dot.setAttribute('aria-label', `Ir a testimonio ${index + 1}`);
            if (index === 0) dot.classList.add('active');
            dotsContainer.appendChild(dot);
            
            dot.addEventListener('click', () => {
                goToSlide(index);
                resetAutoplay();
            });
        });
        
        const dots = Array.from(document.querySelectorAll('.dot'));
        
        const updateSlidePosition = () => {
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            
            slides.forEach(slide => slide.classList.remove('active'));
            slides[currentIndex].classList.add('active');
            
            dots.forEach(dot => dot.classList.remove('active'));
            dots[currentIndex].classList.add('active');
        };
        
        const goToSlide = (index) => {
            currentIndex = index;
            updateSlidePosition();
        };
        
        const nextSlide = () => {
            currentIndex = (currentIndex + 1) % slides.length;
            updateSlidePosition();
        };
        
        const prevSlide = () => {
            currentIndex = (currentIndex - 1 + slides.length) % slides.length;
            updateSlidePosition();
        };
        
        // Initialize
        updateSlidePosition();
        
        // Event listeners
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoplay();
        });
        
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoplay();
        });
        
        // Autoplay
        const startAutoplay = () => {
            autoplayInterval = setInterval(nextSlide, 5000);
        };
        
        const resetAutoplay = () => {
            clearInterval(autoplayInterval);
            startAutoplay();
        };
        
        // Pause on hover
        const carouselContainer = document.querySelector('.carousel-container');
        carouselContainer.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
        carouselContainer.addEventListener('mouseleave', startAutoplay);
        
        // Touch support
        let touchStartX = 0;
        let touchEndX = 0;
        
        carouselContainer.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
            clearInterval(autoplayInterval);
        }, {passive: true});
        
        carouselContainer.addEventListener('touchend', e => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoplay();
        }, {passive: true});
        
        const handleSwipe = () => {
            if (touchEndX < touchStartX - 50) nextSlide();
            if (touchEndX > touchStartX + 50) prevSlide();
        };
        
        startAutoplay();
    }


    /* ==========================================================================
       FAQ ACCORDION
       ========================================================================== */
    const faqItems = document.querySelectorAll('.faq-question');
    
    faqItems.forEach(item => {
        item.addEventListener('click', () => {
            const isExpanded = item.getAttribute('aria-expanded') === 'true';
            const answer = item.nextElementSibling;
            
            // Close all other accordions
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.setAttribute('aria-expanded', 'false');
                    otherItem.nextElementSibling.style.maxHeight = null;
                }
            });
            
            // Toggle current accordion
            if (isExpanded) {
                item.setAttribute('aria-expanded', 'false');
                answer.style.maxHeight = null;
            } else {
                item.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });


    /* ==========================================================================
       CONTACT FORM VALIDATION
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn?.querySelector('.btn-text');
    const btnLoader = submitBtn?.querySelector('.btn-loader');
    const formSuccess = document.getElementById('form-success');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Basic validation
            let isValid = true;
            const requiredFields = contactForm.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('error');
                } else {
                    field.classList.remove('error');
                }
            });
            
            if (!isValid) return;
            
            // Simulate form submission
            btnText.style.display = 'none';
            btnLoader.style.display = 'inline-block';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                // On success
                btnLoader.style.display = 'none';
                btnText.style.display = 'inline-block';
                btnText.textContent = 'Enviado con éxito';
                submitBtn.classList.replace('btn-primary', 'btn-whatsapp'); // Change color to green
                
                formSuccess.style.display = 'flex';
                contactForm.reset();
                
                // Reset button state after a few seconds
                setTimeout(() => {
                    submitBtn.disabled = false;
                    btnText.textContent = 'Solicitar información';
                    submitBtn.classList.replace('btn-whatsapp', 'btn-primary');
                    formSuccess.style.display = 'none';
                }, 5000);
                
            }, 1500);
        });
        
        // Remove error class on input
        contactForm.querySelectorAll('input, select, textarea').forEach(field => {
            field.addEventListener('input', () => {
                field.classList.remove('error');
            });
        });
    }
});

// Custom Smooth Scroll with Easing
class SmoothScroll {
    constructor(options = {}) {
        this.duration = options.duration || 1000; // Default 1 second
        this.easing = options.easing || this.easeInOutCubic;
        this.offset = options.offset || 0; // Offset from target element
        this.init();
    }

    // Easing functions
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    easeInOutQuart(t) {
        return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
    }

    easeOutBounce(t) {
        const n1 = 7.5625;
        const d1 = 2.75;
        
        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
    }

    easeInOutBack(t) {
        const c1 = 1.70158;
        const c2 = c1 * 1.525;
        
        return t < 0.5
            ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2
            : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
    }

    // Calculate optimal scroll position to show entire section
    calculateOptimalPosition(targetElement) {
        const viewportHeight = window.innerHeight;
        const elementRect = targetElement.getBoundingClientRect();
        const elementTop = elementRect.top + window.pageYOffset;
        const elementHeight = elementRect.height;
        const documentHeight = document.documentElement.scrollHeight;
        
        // Try to center the element in the viewport if it fits
        if (elementHeight <= viewportHeight - this.offset * 2) {
            const centeredPosition = elementTop - (viewportHeight - elementHeight) / 2;
            
            // Ensure we don't scroll past the beginning or end of the document
            const maxScroll = documentHeight - viewportHeight;
            return Math.max(0, Math.min(centeredPosition, maxScroll));
        }
        
        // If element is taller than viewport, position it at the top with offset
        const topPosition = elementTop - this.offset;
        const maxScroll = documentHeight - viewportHeight;
        return Math.max(0, Math.min(topPosition, maxScroll));
    }

    // Enhanced scroll animation function
    scrollTo(target, duration = this.duration, easingFunction = this.easing) {
        const targetElement = typeof target === 'string' ? document.querySelector(target) : target;
        
        if (!targetElement) {
            console.warn('Target element not found:', target);
            return;
        }

        const startPosition = window.pageYOffset;
        const targetPosition = this.calculateOptimalPosition(targetElement);
        const distance = targetPosition - startPosition;
        let startTime = null;

        const animation = (currentTime) => {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            
            const easedProgress = easingFunction(progress);
            const currentPosition = startPosition + (distance * easedProgress);
            
            window.scrollTo(0, currentPosition);
            
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        };

        requestAnimationFrame(animation);
    }

    // Initialize event listeners
    init() {
        // Remove CSS smooth scroll to use our custom implementation
        document.documentElement.style.scrollBehavior = 'auto';
        
        // Add click event listeners to all scroll links
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (link) {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                
                if (targetId === '#') return;
                
                // You can customize easing per link by adding data attributes
                const customDuration = parseInt(link.dataset.scrollDuration) || this.duration;
                const easingType = link.dataset.scrollEasing || 'default';
                
                let easingFunction = this.easing;
                switch (easingType) {
                    case 'bounce':
                        easingFunction = this.easeOutBounce;
                        break;
                    case 'back':
                        easingFunction = this.easeInOutBack;
                        break;
                    case 'quart':
                        easingFunction = this.easeInOutQuart;
                        break;
                    default:
                        easingFunction = this.easeInOutCubic;
                }
                
                this.scrollTo(targetId, customDuration, easingFunction);
            }
        });
    }
}

// Initialize smooth scroll when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize with custom options
    new SmoothScroll({
        duration: 1200,        // 1.2 seconds
        offset: 80,           // 80px offset from top (good for fixed headers)
        easing: function(t) { // Custom cubic-bezier-like easing
            return t < 0.5 
                ? 4 * t * t * t 
                : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }
    });
});

// Export for potential use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmoothScroll;
}
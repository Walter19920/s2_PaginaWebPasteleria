// ===== CÓDIGO JAVASCRIPT PARA INDEX.HTML =====

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log('Página cargada - Panadería Delicia');
    
    // Inicializar funcionalidades
    initFAQAcordeon();
    initSmoothScroll();
    initNavbarScroll();
    initGalleryHover();
    initTestimonialRotation();
});

// ===== FUNCIONALIDAD ACORDEÓN PARA FAQ =====
function initFAQAcordeon() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const pregunta = item.querySelector('.faq-pregunta');
        
        pregunta.addEventListener('click', () => {
            // Cerrar otros items abiertos
            const itemAbierto = document.querySelector('.faq-item .faq-pregunta[aria-expanded="true"]');
            if (itemAbierto && itemAbierto !== pregunta) {
                itemAbierto.setAttribute('aria-expanded', 'false');
                itemAbierto.nextElementSibling.style.maxHeight = '0';
                itemAbierto.nextElementSibling.style.padding = '0';
            }
            
            // Alternar el item actual
            const estaAbierto = pregunta.getAttribute('aria-expanded') === 'true';
            pregunta.setAttribute('aria-expanded', !estaAbierto);
            
            const respuesta = pregunta.nextElementSibling;
            if (!estaAbierto) {
                respuesta.style.maxHeight = respuesta.scrollHeight + 'px';
                respuesta.style.padding = '1.5rem';
            } else {
                respuesta.style.maxHeight = '0';
                respuesta.style.padding = '0';
            }
        });
    });
}

// ===== SCROLL SUAVE PARA ENLACES INTERNOS =====
function initSmoothScroll() {
    const enlacesInternos = document.querySelectorAll('a[href^="#"]');
    
    enlacesInternos.forEach(enlace => {
        enlace.addEventListener('click', function(e) {
            e.preventDefault();
            
            const objetivoId = this.getAttribute('href');
            if (objetivoId === '#') return;
            
            const objetivo = document.querySelector(objetivoId);
            if (objetivo) {
                const navHeight = document.querySelector('.nav-bar').offsetHeight;
                const objetivoPos = objetivo.offsetTop - navHeight;
                
                window.scrollTo({
                    top: objetivoPos,
                    behavior: 'smooth'
                });
                
                // Cerrar menú móvil si está abierto
                const menuMovil = document.querySelector('.menu-movil');
                if (menuMovil && menuMovil.classList.contains('activo')) {
                    toggleMenuMovil();
                }
            }
        });
    });
}

// ===== NAVBAR QUE CAMBIA CON EL SCROLL =====
function initNavbarScroll() {
    const navbar = document.querySelector('.nav-bar');
    let ultimaPosicionScroll = window.pageYOffset;
    
    window.addEventListener('scroll', function() {
        const posicionActual = window.pageYOffset;
        
        // Ocultar/mostrar navbar al hacer scroll
        if (posicionActual > 100) {
            navbar.classList.add('scrolled');
            
            if (posicionActual > ultimaPosicionScroll && posicionActual > 200) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            navbar.classList.remove('scrolled');
        }
        
        ultimaPosicionScroll = posicionActual;
        
        // Resaltar enlace de navegación activo
        resaltarEnlaceActivo();
    });
}

// ===== RESALTAR ENLACE DE NAVEGACIÓN ACTIVO =====
function resaltarEnlaceActivo() {
    const secciones = document.querySelectorAll('section[id]');
    const enlacesNav = document.querySelectorAll('.menu a');
    const posicionScroll = window.pageYOffset;
    
    secciones.forEach(seccion => {
        const alturaSeccion = seccion.offsetHeight;
        const topSeccion = seccion.offsetTop - 100;
        const idSeccion = seccion.getAttribute('id');
        
        if (posicionScroll >= topSeccion && posicionScroll < topSeccion + alturaSeccion) {
            enlacesNav.forEach(enlace => {
                enlace.classList.remove('activo');
                if (enlace.getAttribute('href') === `#${idSeccion}`) {
                    enlace.classList.add('activo');
                }
            });
        }
    });
}

// ===== EFECTO HOVER PARA GALERÍA =====
function initGalleryHover() {
    const figuras = document.querySelectorAll('.grid-galeria figure');
    
    figuras.forEach(figura => {
        figura.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.03)';
        });
        
        figura.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// ===== ROTACIÓN AUTOMÁTICA DE TESTIMONIOS =====
function initTestimonialRotation() {
    const testimonios = document.querySelectorAll('.testimonio-card');
    let indiceActual = 0;
    
    if (testimonios.length > 0) {
        // Ocultar todos excepto el primero
        testimonios.forEach((testimonio, index) => {
            if (index !== 0) {
                testimonio.style.opacity = '0';
                testimonio.style.display = 'none';
            }
        });
        
        // Rotar cada 5 segundos
        setInterval(() => {
            testimonios[indiceActual].style.opacity = '0';
            testimonios[indiceActual].style.display = 'none';
            
            indiceActual = (indiceActual + 1) % testimonios.length;
            
            testimonios[indiceActual].style.display = 'block';
            setTimeout(() => {
                testimonios[indiceActual].style.opacity = '1';
            }, 50);
        }, 5000);
    }
}

// ===== FUNCIÓN PARA MENÚ MÓVIL (SI SE IMPLEMENTA) =====
function toggleMenuMovil() {
    const menu = document.querySelector('.menu-movil');
    menu.classList.toggle('activo');
    
    const icono = document.querySelector('.menu-hamburguesa');
    if (menu.classList.contains('activo')) {
        icono.innerHTML = '✕'; // Icono de cerrar
        document.body.style.overflow = 'hidden'; // Prevenir scroll
    } else {
        icono.innerHTML = '☰'; // Icono de hamburguesa
        document.body.style.overflow = 'auto'; // Permitir scroll
    }
}

// ===== OBSERVADOR DE INTERSECCIÓN PARA ANIMACIONES =====
function initIntersectionObserver() {
    const elementos = document.querySelectorAll('.card, .detail-item, .promo-card');
    
    const opciones = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
            }
        });
    }, opciones);
    
    elementos.forEach(elemento => {
        observador.observe(elemento);
    });
}

// Inicializar el observador de intersección cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIntersectionObserver);
} else {
    initIntersectionObserver();
}
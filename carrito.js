// ===== CÓDIGO JAVASCRIPT PARA COMPRAS.HTML =====

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log('Tienda cargada - Panadería Delicia');
    
    // Inicializar funcionalidades del carrito
    initCarrito();
    initFiltrosCategoria();
    initBotonesAgregar();
    initCuponDescuento();
    initCheckout();
});

// ===== VARIABLES GLOBALES =====
let carrito = [];
const cuponesValidos = {
    'DELICIA10': 10,
    'PANADERIA15': 15,
    'BIENVENIDO20': 20
};
let cuponAplicado = null;

// ===== INICIALIZACIÓN DEL CARRITO =====
function initCarrito() {
    // Cargar carrito desde localStorage si existe
    const carritoGuardado = localStorage.getItem('carritoPanaderia');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
        actualizarContadorCarrito();
    }
    
    // Mostrar items del carrito
    renderizarCarrito();
}

// ===== FILTROS POR CATEGORÍA =====
function initFiltrosCategoria() {
    const enlacesCategorias = document.querySelectorAll('.menu-tienda a');
    
    enlacesCategorias.forEach(enlace => {
        enlace.addEventListener('click', function(e) {
            e.preventDefault();
            
            const categoria = this.getAttribute('href').substring(1);
            filtrarProductos(categoria);
            
            // Resaltar enlace activo
            enlacesCategorias.forEach(link => link.classList.remove('activo'));
            this.classList.add('activo');
            
            // Scroll a la categoría
            document.getElementById(categoria).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
}

function filtrarProductos(categoria) {
    const todasCategorias = document.querySelectorAll('.categoria-productos');
    const categoriaObjetivo = document.getElementById(categoria);
    
    // Ocultar todas las categorías
    todasCategorias.forEach(cat => {
        cat.style.display = 'none';
    });
    
    // Mostrar solo la categoría seleccionada
    if (categoriaObjetivo) {
        categoriaObjetivo.style.display = 'block';
    }
}

// ===== BOTONES AGREGAR AL CARRITO =====
function initBotonesAgregar() {
    const botonesAgregar = document.querySelectorAll('.btn-agregar:not(:disabled)');
    
    botonesAgregar.forEach(boton => {
        boton.addEventListener('click', function() {
            const card = this.closest('.product-card');
            const id = card.getAttribute('data-id');
            const nombre = card.querySelector('h3').textContent;
            const precioTexto = card.querySelector('.precio').textContent;
            const precio = parseFloat(precioTexto.replace('S/ ', ''));
            const stock = parseInt(card.querySelector('.stock-value').textContent);
            
            // Verificar stock
            if (stock <= 0) {
                mostrarNotificacion('Producto agotado', 'error');
                return;
            }
            
            // Agregar al carrito
            agregarAlCarrito(id, nombre, precio, 1);
            
            // Animación de confirmación
            this.textContent = '✓ Agregado';
            this.style.backgroundColor = '#28a745';
            
            setTimeout(() => {
                this.textContent = 'Añadir al carrito';
                this.style.backgroundColor = '';
            }, 2000);
        });
    });
}

function agregarAlCarrito(id, nombre, precio, cantidad) {
    // Verificar si el producto ya está en el carrito
    const itemExistente = carrito.find(item => item.id === id);
    
    if (itemExistente) {
        // Actualizar cantidad si ya existe
        itemExistente.cantidad += cantidad;
    } else {
        // Agregar nuevo item al carrito
        carrito.push({
            id,
            nombre,
            precio,
            cantidad
        });
    }
    
    // Guardar en localStorage
    guardarCarrito();
    
    // Actualizar interfaz
    renderizarCarrito();
    actualizarContadorCarrito();
    
    // Mostrar notificación
    mostrarNotificacion(`${nombre} agregado al carrito`, 'success');
}

// ===== RENDERIZAR CARRITO =====
function renderizarCarrito() {
    const contenedor = document.querySelector('.carrito-items');
    const subtotalElem = document.querySelector('.subtotal-valor');
    const descuentoElem = document.querySelector('.descuento-valor');
    const totalElem = document.querySelector('.total-valor');
    
    // Limpiar contenedor
    contenedor.innerHTML = '';
    
    if (carrito.length === 0) {
        contenedor.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío</p>';
        subtotalElem.textContent = 'S/ 0.00';
        descuentoElem.textContent = 'S/ 0.00';
        totalElem.textContent = 'S/ 0.00';
        return;
    }
    
    // Calcular subtotal
    let subtotal = 0;
    
    // Renderizar cada item
    carrito.forEach(item => {
        const itemHTML = `
            <div class="item-carrito" data-id="${item.id}">
                <div class="info-item-carrito">
                    <h4>${item.nombre}</h4>
                    <p class="precio-item">S/ ${item.precio.toFixed(2)}</p>
                </div>
                <div class="controles-item">
                    <button class="btn-disminuir">-</button>
                    <span>${item.cantidad}</span>
                    <button class="btn-aumentar">+</button>
                    <button class="eliminar-item">🗑️</button>
                </div>
            </div>
        `;
        
        contenedor.innerHTML += itemHTML;
        subtotal += item.precio * item.cantidad;
    });
    
    // Calcular descuento
    let descuento = 0;
    if (cuponAplicado) {
        descuento = subtotal * (cuponAplicado / 100);
    }
    
    // Calcular total
    const total = subtotal - descuento;
    
    // Actualizar precios
    subtotalElem.textContent = `S/ ${subtotal.toFixed(2)}`;
    descuentoElem.textContent = `S/ ${descuento.toFixed(2)}`;
    totalElem.textContent = `S/ ${total.toFixed(2)}`;
    
    // Agregar event listeners a los botones
    initControlesCarrito();
}

function initControlesCarrito() {
    // Botones aumentar
    document.querySelectorAll('.btn-aumentar').forEach(boton => {
        boton.addEventListener('click', function() {
            const itemId = this.closest('.item-carrito').getAttribute('data-id');
            const item = carrito.find(item => item.id === itemId);
            
            if (item) {
                item.cantidad += 1;
                guardarCarrito();
                renderizarCarrito();
                actualizarContadorCarrito();
            }
        });
    });
    
    // Botones disminuir
    document.querySelectorAll('.btn-disminuir').forEach(boton => {
        boton.addEventListener('click', function() {
            const itemId = this.closest('.item-carrito').getAttribute('data-id');
            const item = carrito.find(item => item.id === itemId);
            
            if (item && item.cantidad > 1) {
                item.cantidad -= 1;
            } else {
                // Eliminar item si la cantidad es 1
                carrito = carrito.filter(item => item.id !== itemId);
            }
            
            guardarCarrito();
            renderizarCarrito();
            actualizarContadorCarrito();
        });
    });
    
    // Botones eliminar
    document.querySelectorAll('.eliminar-item').forEach(boton => {
        boton.addEventListener('click', function() {
            const itemId = this.closest('.item-carrito').getAttribute('data-id');
            const item = carrito.find(item => item.id === itemId);
            
            if (item) {
                carrito = carrito.filter(item => item.id !== itemId);
                guardarCarrito();
                renderizarCarrito();
                actualizarContadorCarrito();
                
                mostrarNotificacion(`${item.nombre} eliminado del carrito`, 'info');
            }
        });
    });
}

// ===== CUPÓN DE DESCUENTO =====
function initCuponDescuento() {
    const btnAplicarCupon = document.getElementById('aplicar-cupon');
    const inputCupon = document.getElementById('cupon-code');
    const mensajeCupon = document.querySelector('.cupon-message');
    
    btnAplicarCupon.addEventListener('click', function() {
        const codigo = inputCupon.value.trim().toUpperCase();
        
        if (!codigo) {
            mensajeCupon.textContent = 'Por favor ingresa un código';
            mensajeCupon.className = 'cupon-message cupon-invalido';
            return;
        }
        
        if (cuponesValidos[codigo]) {
            cuponAplicado = cuponesValidos[codigo];
            mensajeCupon.textContent = `¡Cupón aplicado! ${cuponAplicado}% de descuento`;
            mensajeCupon.className = 'cupon-message cupon-valido';
            renderizarCarrito();
        } else {
            mensajeCupon.textContent = 'Cupón no válido';
            mensajeCupon.className = 'cupon-message cupon-invalido';
        }
    });
}

// ===== BOTÓN VACIAR CARRITO =====
function initVaciarCarrito() {
    const btnVaciar = document.querySelector('.btn-vaciar-carrito');
    
    btnVaciar.addEventListener('click', function() {
        if (carrito.length === 0) return;
        
        if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
            carrito = [];
            cuponAplicado = null;
            guardarCarrito();
            renderizarCarrito();
            actualizarContadorCarrito();
            
            // Limpiar mensaje de cupón
            document.querySelector('.cupon-message').textContent = '';
            document.getElementById('cupon-code').value = '';
            
            mostrarNotificacion('Carrito vaciado', 'info');
        }
    });
}

// ===== BOTÓN CHECKOUT/PAGO =====
function initCheckout() {
    const btnCheckout = document.querySelector('.btn-checkout');
    
    btnCheckout.addEventListener('click', function() {
        if (carrito.length === 0) {
            mostrarNotificacion('Agrega productos al carrito primero', 'error');
            return;
        }
        
        // Simular proceso de pago
        mostrarNotificacion('Procesando pago...', 'info');
        
        setTimeout(() => {
            // Éxito en el pago
            mostrarNotificacion('¡Compra realizada con éxito!', 'success');
            
            // Vaciar carrito después de compra exitosa
            carrito = [];
            cuponAplicado = null;
            guardarCarrito();
            renderizarCarrito();
            actualizarContadorCarrito();
        }, 2000);
    });
}

// ===== FUNCIONES AUXILIARES =====
function guardarCarrito() {
    localStorage.setItem('carritoPanaderia', JSON.stringify(carrito));
}

function actualizarContadorCarrito() {
    const contador = document.querySelector('.item-count');
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    if (contador) {
        contador.textContent = totalItems;
        contador.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function mostrarNotificacion(mensaje, tipo) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion ${tipo}`;
    notificacion.textContent = mensaje;
    
    // Estilos para la notificación
    notificacion.style.position = 'fixed';
    notificacion.style.top = '20px';
    notificacion.style.right = '20px';
    notificacion.style.padding = '10px 20px';
    notificacion.style.borderRadius = '4px';
    notificacion.style.color = 'white';
    notificacion.style.zIndex = '10000';
    notificacion.style.opacity = '0';
    notificacion.style.transition = 'opacity 0.3s';
    
    // Colores según el tipo
    const colores = {
        success: '#28a745',
        error: '#dc3545',
        info: '#17a2b8',
        warning: '#ffc107'
    };
    
    notificacion.style.backgroundColor = colores[tipo] || colores.info;
    
    // Agregar al DOM
    document.body.appendChild(notificacion);
    
    // Mostrar con animación
    setTimeout(() => {
        notificacion.style.opacity = '1';
    }, 10);
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notificacion.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
}

// Inicializar botón vaciar carrito
initVaciarCarrito();
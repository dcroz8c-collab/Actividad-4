'use strict'

// ==========================================
// 1. CLASE CARRITO
// ==========================================
class Carrito {
    constructor(productos) {
        this.productos = productos; // Catálogo de la API
        this.cantidades = {};       // { SKU: cantidad }
    }

    actualizarUnidades(sku, unidades) {
        this.cantidades[sku] = unidades;
    }

    obtenerInformacionProducto(sku) {
        // Uso .find para buscar en el array this.productos
        const producto = this.productos.find(p => p.SKU === sku);
        return {
            nombre: producto.title,
            precio: producto.price,
            unidades: this.cantidades[sku] || 0
        };
    }
}

// ==========================================
// 2. FUNCIÓN PARA PINTAR (Interfaz)
// ==========================================
function dibujarTienda(productosApi) {
    const contenedor = document.getElementById('carrito__lista');
    
    // Dejo la cabecera igual a HTML original
    let HTML = `
        <div class="carrito__fila cabecera">
            <div class="celda">Producto</div>
            <div class="celda">Cantidad</div>
            <div class="celda">Unidad</div>
            <div class="celda">Total</div>
        </div>
        <hr>`;

    // Recorrer los productos que vienen de la API
    for (let i = 0; i < productosApi.length; i++) {
        let p = productosApi[i];

        HTML += `
            <div class="carrito__fila" data-sku="${p.SKU}">
                <div class="celda">
                    <div class="producto__info">
                        <strong>${p.title}</strong>
                        <small>Ref: ${p.SKU}</small>
                    </div>
                </div>
                <div class="celda">
                    <div class="carrito__selector">
                        <button class="btn-menos" onclick="cambiarUnidades('${p.SKU}', -1)">-</button>
                        
                        <input type="number" value="0" readonly id="input-${p.SKU}">
                        
                        <button class="btn-mas" onclick="cambiarUnidades('${p.SKU}', 1)">+</button>
                    </div>
                </div>
                <div class="celda"><span>${p.price}€</span></div>
                <div class="celda"><span id="total-${p.SKU}">0.00€</span></div>
            </div>`;

            
    }

    contenedor.innerHTML = HTML;
}

// ==========================================
// 3. CARGA INICIAL (API)
// ==========================================
async function cargarTienda() {
    const urlApi = 'https://api.npoint.io/bce9d10944af3f1e85d3';
    
    try {
        const respuesta = await fetch(urlApi);
        const datos = await respuesta.json();

        // Instancia global del carrito
        window.miCarrito = new Carrito(datos.products);

        // Pinto los productos en la web
        dibujarTienda(datos.products);
        
        console.log("Tienda lista con datos de la API");
    } catch (error) {
        console.error("Error al cargar la tienda:", error);
    }
}

// Arrancar!
cargarTienda();

// ==========================================
// 4. GESTIÓN DE EVENTOS (Interacción)
// ==========================================
function cambiarUnidades(sku, operacion) {
    // 1. Busco input ID único
    const input = document.getElementById(`input-${sku}`);
    let cantidadActual = parseInt(input.value);

    // 2. Cálculo de la nueva cantidad (sin permitir que sea menos de 0)
    let nuevaCantidad = cantidadActual + operacion;
    if (nuevaCantidad < 0) nuevaCantidad = 0;

    // 3. Actualizar valor en el HTML
    input.value = nuevaCantidad;

    // 4. Actualizar la lógica en clase Carrito
    window.miCarrito.actualizarUnidades(sku, nuevaCantidad);
    
        console.log("Unidades de " + sku + ": " + nuevaCantidad);

    // 5. Calcular y actualizar el total de la fila
    const info = window.miCarrito.obtenerInformacionProducto(sku);
    const totalFila = info.precio * nuevaCantidad;
    
    // Pintar en el span correspondiente (redondeando a 2 decimales)
    document.getElementById(`total-${sku}`).innerText = totalFila.toFixed(2) + "€";
    
    actualizarResumenGlobal();
}

function actualizarResumenGlobal() {
    let sumaTotal = 0;

    // Recorrer todos los productos que tiene el carrito
    window.miCarrito.productos.forEach(p => {
        const info = window.miCarrito.obtenerInformacionProducto(p.SKU);
        sumaTotal += info.precio * info.unidades;
    });

    // Actualizar el número grande del total
    document.getElementById('precio-total-final').innerText = sumaTotal.toFixed(2) + "€";
}
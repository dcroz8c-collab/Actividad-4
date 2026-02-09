'use strict'

let miCarrito;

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
        let productoEncontrado = null;

        for (let i = 0; i < this.productos.length; i++) {
            if (this.productos[i].SKU === sku) {
                productoEncontrado = this.productos[i];
                break; // dejar de buscar al encontrar el producto
            }
        }

        return {
            nombre: productoEncontrado.title,
            precio: productoEncontrado.price,
            unidades: this.cantidades[sku] || 0
        };
    }
}

// ==========================================
// 2. FUNCIÓN PARA PINTAR (DOM)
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
// 3. TRAER DATOS (API)
// ==========================================
async function cargarTienda() {
    const urlApi = 'https://api.npoint.io/bce9d10944af3f1e85d3';
    
    try {
        const respuesta = await fetch(urlApi);
        const datos = await respuesta.json();

        // Instancia global del carrito
        miCarrito = new Carrito(datos.products);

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
// 4. ACCIONES BOTONES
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
    miCarrito.actualizarUnidades(sku, nuevaCantidad);
    
        console.log("Unidades de " + sku + ": " + nuevaCantidad);

    // 5. Calcular y actualizar el total de la fila
    const info = miCarrito.obtenerInformacionProducto(sku);
    const totalFila = info.precio * nuevaCantidad;
    
    // Pintar en el span correspondiente (redondeando a 2 decimales)
    document.getElementById(`total-${sku}`).innerText = totalFila.toFixed(2) + "€";
    
    actualizarResumenGlobal();
}

// ==========================================
// 5. CÁLCULO TOTAL Y RESUMEN
// ==========================================

function actualizarResumenGlobal() {
    let sumaTotal = 0;
    let resumenHTML = "";

    for (let i = 0; i < miCarrito.productos.length; i++) {
        let p = miCarrito.productos[i];
        const info = miCarrito.obtenerInformacionProducto(p.SKU);
        
        if (info.unidades > 0) {
            sumaTotal += info.precio * info.unidades;
            resumenHTML += `<div class="resumen__listado">
                                <span>${info.unidades}x ${info.nombre}</span>
                                <span>${(info.precio * info.unidades).toFixed(2)}€</span>
                            </div>`;
        }
    }

    // Pintado listas nombres
    document.getElementById('resumen__productos').innerHTML = resumenHTML;
    // Pintado número final
    document.getElementById('precio-total-final').innerText = sumaTotal.toFixed(2) + "€";
}
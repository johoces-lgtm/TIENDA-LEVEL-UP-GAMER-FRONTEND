import { cabecerasAutenticadas } from './authService';
import { listarProductos } from './productoService';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1') + '/pedidos';

// Modo temporal mientras se desarrolla el backend.
export const USAR_MOCK = process.env.REACT_APP_USAR_MOCK === 'true';

function validarCarrito(carrito) {
  if (!Array.isArray(carrito) || carrito.length === 0) {
    throw new Error('El carrito está vacío.');
  }

  for (const item of carrito) {
    if (
      !Number.isInteger(item.cantidad) ||
      item.cantidad <= 0
    ) {
      throw new Error('La cantidad del producto no es válida.');
    }
  }
}

export async function crearPedidoAPI(carrito) {
  validarCarrito(carrito);

  const items = carrito.map((producto) => {
    if (!Number.isInteger(producto.id) || producto.id <= 0) {
      throw new Error('El producto no tiene un ID válido.');
    }

    return {
      productoId: producto.id,
      cantidad: producto.cantidad
    };
  });

  const respuesta = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...cabecerasAutenticadas()
    },
    body: JSON.stringify({ items })
  });

  if (respuesta.status === 409) {
    throw new Error('Stock insuficiente para completar el pedido.');
  }

  if (respuesta.status === 404) {
    throw new Error('Uno de los productos ya no existe.');
  }

  if (respuesta.status === 400) {
    throw new Error('Los datos del pedido no son válidos.');
  }

  if (!respuesta.ok) {
    throw new Error(`Error al crear pedido: ${respuesta.status}`);
  }

  const pedido = await respuesta.json();

  if (
    respuesta.status !== 201 ||
    pedido.estado !== 'CONFIRMADO' ||
    pedido.id == null
  ) {
    throw new Error('No se recibió una confirmación válida del pedido.');
  }

  return pedido;
}

export async function simularPedido(carrito, tieneDescuento = false) {
  validarCarrito(carrito);

  const productos = await listarProductos();
  const cantidades = new Map();

  for (const item of carrito) {
    const cantidadAnterior = cantidades.get(item.codigo) || 0;

    cantidades.set(
      item.codigo,
      cantidadAnterior + item.cantidad
    );
  }

  let subtotal = 0;

  for (const [codigo, cantidad] of cantidades) {
    const producto = productos.find(
      (p) => p.codigo === codigo
    );

    if (!producto) {
      throw new Error('Uno de los productos ya no existe.');
    }

    if (cantidad > producto.stock) {
      throw new Error('Stock insuficiente para completar el pedido.');
    }

    subtotal += producto.precio * cantidad;
  }

  const total = tieneDescuento
    ? subtotal - Math.round(subtotal * 0.2)
    : subtotal;

  return {
    id: null,
    total,
    estado: 'SIMULADO'
  };
}

export async function confirmarPedido(carrito, tieneDescuento = false) {
  if (USAR_MOCK) {
    return simularPedido(carrito, tieneDescuento);
  }

  return crearPedidoAPI(carrito);
}
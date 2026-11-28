import { cabecerasAutenticadas } from './authService';
import {
  obtenerProductos,
  obtenerProductoPorCodigo,
  agregarProducto,
  actualizarProducto,
  eliminarProducto
} from '../data/db';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1') + '/productos';

// Modo temporal mientras se desarrolla el backend.
const USAR_MOCK = process.env.REACT_APP_USAR_MOCK === 'true';

export async function listarProductosAPI() {
  const respuesta = await fetch(API_URL);

  if (!respuesta.ok) {
    throw new Error(
      `Error al obtener productos: ${respuesta.status}`
    );
  }

  return await respuesta.json();
}

export async function listarProductosMock() {
  return obtenerProductos();
}

export async function listarProductos() {
  if (USAR_MOCK) {
    return listarProductosMock();
  }

  return listarProductosAPI();
}

export async function obtenerProductoAPI(codigo) {
  const respuesta = await fetch(
    `${API_URL}/codigo/${encodeURIComponent(codigo)}`
  );

  if (respuesta.status === 404) {
    return null;
  }

  if (!respuesta.ok) {
    throw new Error(
      `Error al obtener producto: ${respuesta.status}`
    );
  }

  return await respuesta.json();
}

export async function obtenerProductoMock(codigo) {
  return obtenerProductoPorCodigo(codigo);
}

export async function obtenerProducto(codigo) {
  if (USAR_MOCK) {
    return obtenerProductoMock(codigo);
  }

  return obtenerProductoAPI(codigo);
}

export async function crearProductoAPI(producto) {
  const respuesta = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...cabecerasAutenticadas()
    },
    body: JSON.stringify(producto)
  });

  if (!respuesta.ok) {
    throw new Error(
      `Error al crear producto: ${respuesta.status}`
    );
  }
}

export async function actualizarProductoAPI(id, producto) {
  if (id == null) {
    throw new Error('El producto no tiene un ID válido.');
  }

  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...cabecerasAutenticadas()
    },
    body: JSON.stringify(producto)
  });

  if (!respuesta.ok) {
    throw new Error(
      `Error al actualizar producto: ${respuesta.status}`
    );
  }
}

export async function eliminarProductoAPI(id) {
  if (id == null) {
    throw new Error('El producto no tiene un ID válido.');
  }

  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    ...(Object.keys(cabecerasAutenticadas()).length ? { headers: cabecerasAutenticadas() } : {})
  });

  if (!respuesta.ok) {
    throw new Error(
      `Error al eliminar producto: ${respuesta.status}`
    );
  }
}

export async function crearProducto(producto) {
  if (USAR_MOCK) {
    const resultado = agregarProducto(producto);

    if (!resultado.exito) {
      throw new Error(resultado.mensaje);
    }

    return;
  }

  return crearProductoAPI(producto);
}

export async function editarProducto(producto) {
  if (USAR_MOCK) {
    const resultado = actualizarProducto(producto);

    if (!resultado.exito) {
      throw new Error(resultado.mensaje);
    }

    return;
  }

  const { id, ...datos } = producto;

  return actualizarProductoAPI(id, datos);
}

export async function borrarProducto(producto) {
  if (USAR_MOCK) {
    const resultado = eliminarProducto(producto.codigo);

    if (!resultado.exito) {
      throw new Error(resultado.mensaje);
    }

    return;
  }

  return eliminarProductoAPI(producto.id);
}

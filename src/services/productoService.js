import {
  obtenerProductos,
  obtenerProductoPorCodigo
} from '../data/db';

const API_URL = 'http://localhost:8080/api/v1/productos';

// Modo temporal mientras se desarrolla el backend.
const USAR_MOCK = true;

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
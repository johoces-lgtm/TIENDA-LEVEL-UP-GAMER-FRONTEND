import {
  cabecerasAutenticadas,
  AUTH_SIMULADA
} from './authService';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1');

async function solicitar(ruta, metodo = 'GET', datos) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...cabecerasAutenticadas()
    },
    body: datos ? JSON.stringify(datos) : undefined
  });

  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => ({}));

    throw new Error(
      error.mensaje || `Error HTTP ${respuesta.status}`
    );
  }

  if (respuesta.status === 204) return;

  return respuesta.json();
}

export function listarCategorias() {
  if (AUTH_SIMULADA) {
    return Promise.resolve([
      'Juegos de Mesa', 'Accesorios', 'Consolas',
      'Computadores Gamer', 'Sillas Gamers',
      'Mouse', 'Mousepad', 'Poleras Personalizadas'
    ].map((nombre, i) => ({ id: i + 1, nombre })));
  }

  return solicitar('/categorias');
}

export const guardarCategoria = (datos, id) =>
  solicitar(id ? `/categorias/${id}` : '/categorias',
    id ? 'PUT' : 'POST', datos);

export const eliminarCategoria = (id) =>
  solicitar(`/categorias/${id}`, 'DELETE');

export const listarUsuarios = () =>
  solicitar('/usuarios');

export const actualizarUsuario = (id, datos) =>
  solicitar(`/usuarios/${id}`, 'PUT', datos);

export const desactivarUsuario = (id) =>
  solicitar(`/usuarios/${id}`, 'DELETE');

export const listarPedidos = () =>
  solicitar('/pedidos');

export const obtenerPedido = (id) =>
  solicitar(`/pedidos/${id}`);
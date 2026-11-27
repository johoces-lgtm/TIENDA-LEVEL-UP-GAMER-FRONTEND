
import React from 'react';

import {
  render,
  screen,
  cleanup
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';

import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

import Header from './Header';

describe('Componente Header - EP3', () => {

  afterEach(cleanup);

  const renderizarHeader = (
    totalItems = 0,
    rol = null
  ) => {

    const usuario = rol
      ? {
          nombre: 'Usuario Demo',
          correo: 'usuario@levelup.test',
          rol
        }
      : null;

    const auth = {
      usuario,
      autenticado: Boolean(usuario),
      cargandoSesion: false,
      tieneRol: (...roles) =>
        Boolean(usuario && roles.includes(usuario.rol)),
      cerrarSesion: jasmine.createSpy('cerrarSesion')
    };

    render(
      <AuthContext.Provider value={auth}>
        <CartContext.Provider
          value={{
            totalItems,
            limpiarCarrito: jasmine.createSpy('limpiarCarrito')
          }}
        >
          <MemoryRouter>
            <Header />
          </MemoryRouter>
        </CartContext.Provider>
      </AuthContext.Provider>
    );
  };

  it('Debe renderizar el título de la tienda', () => {
    renderizarHeader();

    expect(
      screen.getByText(/LEVEL-UP GAMER/i)
    ).not.toBeNull();
  });

  it('Debe mostrar la cantidad del carrito', () => {
    renderizarHeader(4);

    expect(
      screen.getByText('4')
    ).not.toBeNull();
  });

  it('Debe ocultar Administración a un cliente', () => {
    renderizarHeader(0, 'CLIENTE');

    expect(
      screen.queryByText('Administración')
    ).toBeNull();
  });

  it('Debe mostrar Administración al administrador', () => {
    renderizarHeader(0, 'ADMIN');

    expect(
      screen.getByText('Administración')
    ).not.toBeNull();
  });

});

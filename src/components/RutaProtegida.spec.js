
import React from 'react';

import {
  render,
  screen,
  cleanup
} from '@testing-library/react';

import {
  MemoryRouter,
  Routes,
  Route
} from 'react-router-dom';

import { AuthContext } from '../context/AuthContext';
import RutaProtegida from './RutaProtegida';

describe('Protección de rutas - EP3', () => {

  afterEach(cleanup);

  const renderizarRuta = (rol) => {

    const usuario = rol ? { rol } : null;

    render(
      <AuthContext.Provider
        value={{
          usuario,
          cargandoSesion: false
        }}
      >
        <MemoryRouter initialEntries={['/admin']}>

          <Routes>

            <Route
              path="/admin"
              element={
                <RutaProtegida roles={['ADMIN']}>
                  <h1>Panel privado</h1>
                </RutaProtegida>
              }
            />

            <Route
              path="/login"
              element={<h1>Login requerido</h1>}
            />

            <Route
              path="/catalogo"
              element={<h1>Catálogo público</h1>}
            />

          </Routes>

        </MemoryRouter>
      </AuthContext.Provider>
    );
  };

  it('Debe redirigir al login a un visitante', async () => {
    renderizarRuta(null);

    const mensaje = await screen.findByText(
      'Login requerido'
    );

    expect(mensaje).not.toBeNull();
  });

  it('Debe impedir que un cliente acceda al panel administrativo', async () => {
    renderizarRuta('CLIENTE');

    const mensaje = await screen.findByText(
      'Catálogo público'
    );

    expect(mensaje).not.toBeNull();
  });

  it('Debe impedir que un vendedor acceda al panel administrativo', async () => {
    renderizarRuta('VENDEDOR');

    const mensaje = await screen.findByText(
      'Catálogo público'
    );

    expect(mensaje).not.toBeNull();
  });

  it('Debe permitir el acceso al administrador', async () => {
    renderizarRuta('ADMIN');

    const panel = await screen.findByText(
      'Panel privado'
    );

    expect(panel).not.toBeNull();
  });

});

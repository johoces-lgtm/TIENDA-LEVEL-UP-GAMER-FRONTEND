
import React from 'react';

import {
  render,
  screen,
  fireEvent,
  cleanup,
  act
} from '@testing-library/react';

import {
  MemoryRouter,
  Routes,
  Route
} from 'react-router-dom';

import { AuthProvider } from '../context/AuthContext';
import Login from './Login';

describe('Pruebas Unitarias Frontend - Login', () => {

  let sesionAnterior;

  beforeEach(() => {
    sesionAnterior = sessionStorage.getItem(
      'sesion_levelup'
    );

    sessionStorage.removeItem('sesion_levelup');
  });

  afterEach(() => {
    cleanup();

    if (sesionAnterior === null) {
      sessionStorage.removeItem('sesion_levelup');
    } else {
      sessionStorage.setItem(
        'sesion_levelup',
        sesionAnterior
      );
    }
  });

  const renderizarLogin = () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/"
              element={<h1>Inicio de prueba</h1>}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
  };

  it('Debe renderizar el formulario de login', () => {
    renderizarLogin();

    expect(
      screen.getByText('INICIAR SESIÓN')
    ).not.toBeNull();
  });

  it('Debe actualizar el correo ingresado', () => {
    renderizarLogin();

    const inputCorreo = screen.getByLabelText(
      /Correo Electrónico/i
    );

    fireEvent.change(inputCorreo, {
      target: { value: 'gamer@duoc.cl' }
    });

    expect(inputCorreo.value).toBe('gamer@duoc.cl');
  });

  it('Debe iniciar sesión y navegar al inicio', async () => {
    renderizarLogin();

    fireEvent.change(
      screen.getByLabelText(/Correo Electrónico/i),
      {
        target: { value: 'admin@levelup.test' }
      }
    );

    fireEvent.change(
      screen.getByLabelText('Contraseña'),
      {
        target: { value: 'Demo1234' }
      }
    );

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Ingresar'
        })
      );
    });

    const titulo = await screen.findByText(
      'Inicio de prueba'
    );

    expect(titulo).not.toBeNull();
  });

});

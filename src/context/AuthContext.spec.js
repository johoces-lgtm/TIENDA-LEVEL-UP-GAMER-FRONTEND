
import React from 'react';

import {
  render,
  screen,
  fireEvent,
  cleanup,
  act
} from '@testing-library/react';

import {
  AuthProvider,
  useAuth
} from './AuthContext';

describe('Contexto de autenticación - EP3', () => {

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

  const ComponentePrueba = () => {
    const {
      usuario,
      autenticado,
      cargandoSesion,
      iniciarSesion,
      cerrarSesion,
      tieneRol
    } = useAuth();

    const [error, setError] = React.useState('');

    const ingresar = async (correo, password) => {
      try {
        setError('');
        await iniciarSesion(correo, password);
      } catch (error) {
        setError(error.message);
      }
    };

    if (cargandoSesion) {
      return <p>Recuperando sesión...</p>;
    }

    return (
      <div>

        <p>
          {autenticado
            ? 'Sesión activa'
            : 'Sin sesión'}
        </p>

        <p data-testid="rol">
          {usuario ? usuario.rol : 'VISITANTE'}
        </p>

        {tieneRol('ADMIN') && (
          <p>Permiso administrativo</p>
        )}

        {error && (
          <p role="alert">{error}</p>
        )}

        <button onClick={() =>
          ingresar('admin@levelup.test', 'Demo1234')
        }>
          Ingresar administrador
        </button>

        <button onClick={() =>
          ingresar('cliente@levelup.test', 'Demo1234')
        }>
          Ingresar cliente
        </button>

        <button onClick={() =>
          ingresar('admin@levelup.test', 'incorrecta')
        }>
          Ingresar incorrectamente
        </button>

        <button onClick={cerrarSesion}>
          Cerrar sesión
        </button>

      </div>
    );
  };

  const renderizarAuth = () => {
    return render(
      <AuthProvider>
        <ComponentePrueba />
      </AuthProvider>
    );
  };

  const ingresarAdmin = async () => {
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Ingresar administrador'
        })
      );
    });
  };

  it('Debe iniciar sin una sesión activa', async () => {
    renderizarAuth();

    const mensaje = await screen.findByText('Sin sesión');

    expect(mensaje).not.toBeNull();

    expect(
      screen.getByTestId('rol').textContent
    ).toBe('VISITANTE');
  });

  it('Debe iniciar sesión como administrador sin almacenar contraseñas', async () => {
    renderizarAuth();

    await screen.findByText('Sin sesión');

    await ingresarAdmin();

    expect(
      screen.getByTestId('rol').textContent
    ).toBe('ADMIN');

    expect(
      screen.getByText('Permiso administrativo')
    ).not.toBeNull();

    const sesion = JSON.parse(
      sessionStorage.getItem('sesion_levelup')
    );

    expect(sesion.usuario.password).toBeUndefined();
    expect(sesion.accessToken).toBeUndefined();
    expect(sesion.simulado).toBe(true);
  });

  it('Debe recuperar la sesión después de recargar el contexto', async () => {
    const vista = renderizarAuth();

    await screen.findByText('Sin sesión');

    await ingresarAdmin();

    vista.unmount();

    renderizarAuth();

    await screen.findByText('Sesión activa');

    expect(
      screen.getByTestId('rol').textContent
    ).toBe('ADMIN');
  });

  it('Debe impedir permisos administrativos a un cliente', async () => {
    renderizarAuth();

    await screen.findByText('Sin sesión');

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Ingresar cliente'
        })
      );
    });

    expect(
      screen.getByTestId('rol').textContent
    ).toBe('CLIENTE');

    expect(
      screen.queryByText('Permiso administrativo')
    ).toBeNull();
  });

  it('Debe cerrar la sesión y eliminar los datos almacenados', async () => {
    renderizarAuth();

    await screen.findByText('Sin sesión');

    await ingresarAdmin();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Cerrar sesión'
      })
    );

    expect(
      screen.getByText('Sin sesión')
    ).not.toBeNull();

    expect(
      sessionStorage.getItem('sesion_levelup')
    ).toBeNull();
  });

  it('Debe rechazar una sesión almacenada con JSON inválido', async () => {
    sessionStorage.setItem(
      'sesion_levelup',
      'datos-invalidos'
    );

    renderizarAuth();

    await screen.findByText('Sin sesión');

    expect(
      sessionStorage.getItem('sesion_levelup')
    ).toBeNull();
  });

});

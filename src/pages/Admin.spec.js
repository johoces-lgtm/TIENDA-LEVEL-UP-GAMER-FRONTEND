import React from 'react';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within
} from '@testing-library/react';

import Admin from './Admin';

describe('Panel administrativo - EP3', () => {

  let datosAnteriores;

  const producto = {
    codigo: 'J001',
    nombre: 'Catan',
    categoria: 'Juegos de Mesa',
    precio: 29990,
    stock: 15,
    descripcion: 'Producto de prueba',
    imagen: 'assets/img/catan.jpg'
  };

  beforeEach(() => {
    datosAnteriores = localStorage.getItem('productos_levelup');

    localStorage.setItem(
      'productos_levelup',
      JSON.stringify([producto])
    );
  });

  afterEach(() => {
    cleanup();

    if (datosAnteriores === null) {
      localStorage.removeItem('productos_levelup');
    } else {
      localStorage.setItem(
        'productos_levelup',
        datosAnteriores
      );
    }
  });

  const completarFormulario = (codigo) => {
    fireEvent.change(
      screen.getByPlaceholderText('Ej: J003'),
      { target: { value: codigo } }
    );

    fireEvent.change(
      screen.getByPlaceholderText('Ej: Teclado Mecánico RGB'),
      { target: { value: 'Teclado de prueba' } }
    );

    fireEvent.change(
      screen.getByPlaceholderText('49990'),
      { target: { value: '25000' } }
    );

    fireEvent.change(
      screen.getByPlaceholderText('10'),
      { target: { value: '5' } }
    );

    fireEvent.change(
      screen.getByPlaceholderText('assets/img/nombre.jpg'),
      { target: { value: 'assets/img/catan.jpg' } }
    );
  };

  it('Debe mostrar el inventario de productos', async () => {
    render(<Admin />);

    const fila = await screen.findByRole('row', {
      name: /J001/
    });

    expect(fila.textContent).toContain('Catan');
  });

  it('Debe permitir crear un producto', async () => {
    render(<Admin />);

    await screen.findByRole('row', {
      name: /J001/
    });

    completarFormulario('TEST01');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Agregar Producto'
      })
    );

    const fila = await screen.findByRole('row', {
      name: /TEST01/
    });

    expect(fila.textContent).toContain(
      'Teclado de prueba'
    );
  });

  it('Debe rechazar códigos duplicados', async () => {
    render(<Admin />);

    await screen.findByRole('row', {
      name: /J001/
    });

    completarFormulario('J001');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Agregar Producto'
      })
    );

    const alerta = await screen.findByRole('alert');

    expect(alerta.textContent).toContain(
      'El código de producto ya existe.'
    );

    const productos = JSON.parse(
      localStorage.getItem('productos_levelup')
    );

    expect(productos.length).toBe(1);
  });

  it('Debe permitir actualizar el stock a cero', async () => {
    spyOn(window, 'scrollTo');

    render(<Admin />);

    const botonEditar = await screen.findByRole('button', {
      name: 'Editar J001'
    });

    fireEvent.click(botonEditar);

    fireEvent.change(
      screen.getByPlaceholderText('10'),
      { target: { value: '0' } }
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Guardar Cambios'
      })
    );

    const alerta = await screen.findByRole('alert');

    expect(alerta.textContent).toContain(
      'Producto actualizado correctamente.'
    );

    const productos = JSON.parse(
      localStorage.getItem('productos_levelup')
    );

    expect(productos[0].stock).toBe(0);
  });

  it('Debe eliminar un producto cuando se confirma', async () => {
    spyOn(window, 'confirm').and.returnValue(true);

    render(<Admin />);

    const fila = await screen.findByRole('row', {
      name: /J001/
    });

    fireEvent.click(
      within(fila).getByRole('button', {
        name: 'Eliminar J001'
      })
    );

    const mensaje = await screen.findByText(
      'No existen productos registrados.'
    );

    expect(mensaje).not.toBeNull();
  });

});
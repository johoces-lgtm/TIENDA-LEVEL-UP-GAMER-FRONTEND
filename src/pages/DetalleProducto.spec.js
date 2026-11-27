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

import { CartContext } from '../context/CartContext';
import DetalleProducto from './DetalleProducto';

describe('Detalle de producto - EP3', () => {

    let datosAnteriores;

    beforeEach(() => {
        datosAnteriores = localStorage.getItem('productos_levelup');
        localStorage.removeItem('productos_levelup');
    });

    afterEach(() => {
        cleanup();

        if (datosAnteriores === null) {
            localStorage.removeItem('productos_levelup');
        } else {
            localStorage.setItem('productos_levelup', datosAnteriores);
        }
    });

    const renderizarDetalle = (codigo, carrito = []) => {
        render(
            <CartContext.Provider value={{
                carrito,
                agregarAlCarrito: jasmine.createSpy('agregarAlCarrito')
            }}>
                <MemoryRouter initialEntries={[`/producto/${codigo}`]}>
                    <Routes>
                        <Route
                            path="/producto/:codigo"
                            element={<DetalleProducto />}
                        />
                    </Routes>
                </MemoryRouter>
            </CartContext.Provider>
        );
    };

    it('Debe mostrar el producto correspondiente al código', async () => {
        renderizarDetalle('J001');

        const titulo = await screen.findByRole('heading', {
            name: 'Catan'
        });

        expect(titulo).not.toBeNull();
    });

    it('Debe informar cuando un producto no existe', async () => {
        renderizarDetalle('NOEXISTE');

        const alerta = await screen.findByRole('alert');

        expect(alerta.textContent).toContain(
            'El producto solicitado no existe.'
        );
    });

    it('Debe deshabilitar la compra de un producto sin stock', async () => {
        localStorage.setItem('productos_levelup', JSON.stringify([
            {
                codigo: 'TEST01',
                nombre: 'Producto de prueba',
                categoria: 'Accesorios',
                precio: 10000,
                descripcion: 'Producto agotado para testing',
                imagen: 'assets/img/catan.jpg',
                stock: 0
            }
        ]));

        renderizarDetalle('TEST01');

        const boton = await screen.findByRole('button', {
            name: 'Sin stock'
        });

        expect(boton.disabled).toBe(true);
    });

    it('Debe informar cuando falla la carga del producto', async () => {
        localStorage.setItem('productos_levelup', 'datos-invalidos');

        renderizarDetalle('J001');

        const alerta = await screen.findByRole('alert');

        expect(alerta.textContent).toContain(
            'No fue posible cargar el producto.'
        );
    });

    it('Debe bloquear nuevas unidades cuando el carrito alcanza el stock', async () => {
        renderizarDetalle('CO001', [
            {
                codigo: 'CO001',
                cantidad: 5
            }
        ]);

        const boton = await screen.findByRole('button', {
            name: 'Stock máximo en carrito'
        });

        expect(boton.disabled).toBe(true);
    });
});
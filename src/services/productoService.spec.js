import {
  listarProductosAPI,
  listarProductosMock,
  obtenerProductoAPI
} from './productoService';

describe('Servicio de productos - EP3', () => {

    it('Debe obtener los productos simulados', async () => {
        const productos = await listarProductosMock();

        expect(Array.isArray(productos)).toBe(true);
        expect(productos.length).toBeGreaterThan(0);
    });

    it('Debe devolver los productos cuando la API responde correctamente', async () => {
        const productos = [
            {
                codigo: 'J001',
                nombre: 'Catan',
                precio: 29990,
                stock: 15
            }
        ];

        spyOn(window, 'fetch').and.resolveTo({
            ok: true,
            status: 200,
            json: async () => productos
        });

        const resultado = await listarProductosAPI();

        expect(resultado).toEqual(productos);
        expect(window.fetch).toHaveBeenCalledWith(
            'http://localhost:8080/api/v1/productos'
        );
    });

    it('Debe informar un error cuando el servidor no está disponible', async () => {
        spyOn(window, 'fetch').and.resolveTo({
            ok: false,
            status: 503
        });

        await expectAsync(
            listarProductosAPI()
        ).toBeRejectedWithError(
            'Error al obtener productos: 503'
        );
    });

    it('Debe informar un fallo de conexión', async () => {
        spyOn(window, 'fetch').and.rejectWith(
            new Error('Sin conexión')
        );

        await expectAsync(
            listarProductosAPI()
        ).toBeRejectedWithError('Sin conexión');
    });

});


describe('Servicio de detalle de productos - EP3', () => {

    it('Debe obtener un producto mediante su código', async () => {
        const producto = {
            codigo: 'J001',
            nombre: 'Catan',
            precio: 29990,
            stock: 15
        };

        spyOn(window, 'fetch').and.resolveTo({
            ok: true,
            status: 200,
            json: async () => producto
        });

        const resultado = await obtenerProductoAPI('J001');

        expect(resultado).toEqual(producto);

        expect(window.fetch).toHaveBeenCalledWith(
            'http://localhost:8080/api/v1/productos/codigo/J001'
        );
    });

    it('Debe retornar null cuando el producto no existe', async () => {
        spyOn(window, 'fetch').and.resolveTo({
            ok: false,
            status: 404
        });

        const resultado = await obtenerProductoAPI('NOEXISTE');

        expect(resultado).toBeNull();
    });

    it('Debe informar un error interno del servidor', async () => {
        spyOn(window, 'fetch').and.resolveTo({
            ok: false,
            status: 500
        });

        await expectAsync(
            obtenerProductoAPI('J001')
        ).toBeRejectedWithError(
            'Error al obtener producto: 500'
        );
    });

});
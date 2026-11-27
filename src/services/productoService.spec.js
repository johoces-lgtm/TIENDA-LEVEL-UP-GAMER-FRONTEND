import {
  listarProductosAPI,
  listarProductosMock,
  obtenerProductoAPI,
  crearProductoAPI,
  actualizarProductoAPI,
  eliminarProductoAPI,
  crearProducto,
  editarProducto,
  borrarProducto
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

describe('Operaciones CRUD REST - EP3', () => {

  const producto = {
    codigo: 'TEST01',
    nombre: 'Teclado de prueba',
    categoria: 'Accesorios',
    precio: 25000,
    stock: 10
  };

  it('Debe enviar un POST para crear un producto', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 201
    });

    await crearProductoAPI(producto);

    expect(window.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/productos',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(producto)
      }
    );
  });

  it('Debe enviar un PUT para actualizar un producto', async () => {
    const actualizado = {
      ...producto,
      stock: 20
    };

    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 200
    });

    await actualizarProductoAPI(1, actualizado);

    expect(window.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/productos/1',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(actualizado)
      }
    );
  });

  it('Debe enviar un DELETE sin exigir un JSON de respuesta', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 204
    });

    await eliminarProductoAPI(1);

    expect(window.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/productos/1',
      {
        method: 'DELETE'
      }
    );
  });

  it('Debe informar un conflicto al crear un producto', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: false,
      status: 409
    });

    await expectAsync(
      crearProductoAPI(producto)
    ).toBeRejectedWithError(
      'Error al crear producto: 409'
    );
  });

});

describe('Operaciones CRUD simuladas - EP3', () => {

  let datosAnteriores;

  const producto = {
    codigo: 'TEST01',
    nombre: 'Teclado de prueba',
    categoria: 'Accesorios',
    precio: 25000,
    descripcion: 'Producto utilizado para testing',
    imagen: 'assets/img/catan.jpg',
    stock: 10
  };

  beforeEach(() => {
    datosAnteriores = localStorage.getItem(
      'productos_levelup'
    );

    localStorage.setItem('productos_levelup', '[]');
  });

  afterEach(() => {
    if (datosAnteriores === null) {
      localStorage.removeItem('productos_levelup');
    } else {
      localStorage.setItem(
        'productos_levelup',
        datosAnteriores
      );
    }
  });

  it('Debe crear, actualizar y eliminar un producto', async () => {
    await crearProducto(producto);

    let productos = await listarProductosMock();

    expect(productos.length).toBe(1);
    expect(productos[0].stock).toBe(10);

    await editarProducto({
      ...producto,
      stock: 0
    });

    productos = await listarProductosMock();

    expect(productos[0].stock).toBe(0);

    await borrarProducto(producto);

    productos = await listarProductosMock();

    expect(productos.length).toBe(0);
  });

  it('Debe rechazar la creación de códigos duplicados', async () => {
    await crearProducto(producto);

    await expectAsync(
      crearProducto(producto)
    ).toBeRejectedWithError(
      'El código de producto ya existe.'
    );

    const productos = await listarProductosMock();

    expect(productos.length).toBe(1);
  });

});

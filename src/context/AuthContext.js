
import React, {
    createContext,
    useState,
    useEffect,
    useContext
} from 'react';

import {
    iniciarSesion as autenticarUsuario,
    consultarPerfilAPI,
    renovarSesionAPI,
    AUTH_SIMULADA
} from '../services/authService';

export const AuthContext = createContext();

const CLAVE_SESION = 'sesion_levelup';

const ROLES_VALIDOS = [
    'ADMIN',
    'VENDEDOR',
    'CLIENTE'
];

function normalizarUsuario(usuario) {
    if (
        !usuario ||
        !ROLES_VALIDOS.includes(usuario.rol) ||
        typeof usuario.correo !== 'string' ||
        !usuario.correo.trim()
    ) {
        throw new Error('El perfil del usuario no es válido.');
    }

    return {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
    };
}

export const AuthProvider = ({ children }) => {

    const [usuario, setUsuario] = useState(null);
    const [token, setToken] = useState(null);
    const [cargandoSesion, setCargandoSesion] = useState(true);

    // Recuperar la sesión al actualizar la página.

    useEffect(() => {
        let vigente = true;

        const recuperarSesion = async () => {
            try {
                // Eliminar credenciales y sesión obsoletas de EP2.
                localStorage.removeItem('claveRegistrada');
                localStorage.removeItem('usuarioActivo');
                localStorage.removeItem('correoRegistrado');
                localStorage.removeItem('nombreRegistrado');
                const guardado = sessionStorage.getItem(CLAVE_SESION);

                if (!guardado) {
                    return;
                }

                const sesion = JSON.parse(guardado);

                if (AUTH_SIMULADA && sesion.simulado === true) {
                    const perfil = normalizarUsuario(sesion.usuario);

                    if (vigente) {
                        setUsuario(perfil);
                    }

                } else if (
                    !AUTH_SIMULADA &&
                    sesion.simulado === false &&
                    typeof sesion.accessToken === 'string' &&
                    sesion.accessToken
                ) {
                    const perfil = normalizarUsuario(
                        await consultarPerfilAPI(sesion.accessToken)
                    );

                    if (vigente) {
                        setUsuario(perfil);
                        setToken(sesion.accessToken);
                    }

                } else {
                    throw new Error('La sesión almacenada no es válida.');
                }

            } catch (error) {
                if (vigente) {
                    sessionStorage.removeItem(CLAVE_SESION);
                    setUsuario(null);
                    setToken(null);
                }

            } finally {
                if (vigente) {
                    setCargandoSesion(false);
                }
            }
        };

        recuperarSesion();

        return () => {
            vigente = false;
        };

    }, []);

    // Comprobar la expiracion y renovar el JWT.
    useEffect(() => {
        if (AUTH_SIMULADA || !token) return;

        let vigente = true;
        let renovando = false;

        const sesionOriginal = sessionStorage.getItem(CLAVE_SESION);

        const sigueActiva = () =>
            vigente &&
            sessionStorage.getItem(CLAVE_SESION) === sesionOriginal;

        const revisarSesion = async () => {
            if (renovando || !sigueActiva()) return;

            try {
                const contenido = token.split('.')[1]
                    .replace(/-/g, '+')
                    .replace(/_/g, '/');

                const datos = JSON.parse(atob(contenido));
                const restante = datos.exp * 1000 - Date.now();

                if (restante <= 0) {
                    throw new Error('Sesion expirada');
                }

                const limite = datos.inicioSesion + 8 * 60 * 60;

                if (restante > 5 * 60 * 1000 || datos.exp >= limite) {
                    return;
                }

                renovando = true;

                const nuevoToken = await renovarSesionAPI(token);
                const perfil = normalizarUsuario(
                    await consultarPerfilAPI(nuevoToken)
                );

                if (sigueActiva()) {
                    sessionStorage.setItem(CLAVE_SESION, JSON.stringify({
                        accessToken: nuevoToken,
                        simulado: false
                    }));

                    setToken(nuevoToken);
                    setUsuario(perfil);
                }

            } catch (error) {
                if (sigueActiva()) {
                    sessionStorage.removeItem(CLAVE_SESION);
                    setUsuario(null);
                    setToken(null);
                }
            } finally {
                renovando = false;
            }
        };

        revisarSesion();

        const intervalo = setInterval(revisarSesion, 30000);
        window.addEventListener('focus', revisarSesion);

        return () => {
            vigente = false;
            clearInterval(intervalo);
            window.removeEventListener('focus', revisarSesion);
        };
    }, [token]);

    // Iniciar una nueva sesión.

    const iniciarSesion = async (correo, password) => {
        const resultado = await autenticarUsuario(
            correo,
            password
        );

        const perfil = normalizarUsuario(resultado.usuario);

        if (resultado.simulado !== AUTH_SIMULADA) {
            throw new Error('El modo de autenticación no es válido.');
        }

        if (
            !AUTH_SIMULADA &&
            (
                typeof resultado.accessToken !== 'string' ||
                !resultado.accessToken
            )
        ) {
            throw new Error('No se recibió un token válido.');
        }

        const sesion = AUTH_SIMULADA
            ? {
                usuario: perfil,
                simulado: true
            }
            : {
                accessToken: resultado.accessToken,
                simulado: false
            };

        sessionStorage.setItem(
            CLAVE_SESION,
            JSON.stringify(sesion)
        );

        setUsuario(perfil);
        setToken(
            AUTH_SIMULADA ? null : resultado.accessToken
        );

        return perfil;
    };

    // Cerrar la sesión.

    const cerrarSesion = () => {
        sessionStorage.removeItem(CLAVE_SESION);
        setUsuario(null);
        setToken(null);
    };

    // Consultar permisos según el rol.

    const tieneRol = (...roles) => {
        return Boolean(
            usuario && roles.includes(usuario.rol)
        );
    };

    return (
        <AuthContext.Provider
            value={{
                usuario,
                token,
                cargandoSesion,
                autenticado: Boolean(usuario),
                simulado: AUTH_SIMULADA,
                iniciarSesion,
                cerrarSesion,
                tieneRol
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            'useAuth debe utilizarse dentro de AuthProvider.'
        );
    }

    return contexto;
};

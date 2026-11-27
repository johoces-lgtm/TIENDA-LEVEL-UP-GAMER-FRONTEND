
import React, { useState } from 'react';
import {
  Form,
  Button,
  Container,
  Row,
  Col,
  Alert
} from 'react-bootstrap';

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);

  const {
    iniciarSesion,
    cargandoSesion,
    simulado
  } = useAuth();

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando || cargandoSesion) {
      return;
    }

    setError('');
    setProcesando(true);

    try {
      await iniciarSesion(correo, contrasena);
      navigate('/');

    } catch (error) {
      setError(error.message);

    } finally {
      setProcesando(false);
    }
  };

  return (
    <Container className="my-5">
      <Row className="justify-content-md-center">
        <Col md={4}>

          <h2 className="text-center mb-4">
            INICIAR SESIÓN
          </h2>

          {simulado && (
            <Alert variant="warning">
              Modo de desarrollo: utiliza solamente
              cuentas ficticias de prueba.
            </Alert>
          )}

          {error && (
            <Alert variant="danger">
              {error}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>

            <Form.Group
              controlId="correo"
              className="mb-3"
            >
              <Form.Label>
                Correo Electrónico
              </Form.Label>

              <Form.Control
                type="email"
                value={correo}
                onChange={(e) =>
                  setCorreo(e.target.value)
                }
                autoComplete="email"
                disabled={procesando}
                required
              />
            </Form.Group>

            <Form.Group
              controlId="contrasena"
              className="mb-3"
            >
              <Form.Label>
                Contraseña
              </Form.Label>

              <Form.Control
                type="password"
                value={contrasena}
                onChange={(e) =>
                  setContrasena(e.target.value)
                }
                autoComplete="current-password"
                disabled={procesando}
                required
              />
            </Form.Group>

            <Button
              variant="primary"
              type="submit"
              className="w-100 mb-3"
              disabled={procesando || cargandoSesion}
            >
              {procesando
                ? 'Ingresando...'
                : 'Ingresar'}
            </Button>

            <div className="text-center">
              ¿No tienes cuenta?{' '}
              <Link to="/registro">
                Regístrate aquí
              </Link>
            </div>

          </Form>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;

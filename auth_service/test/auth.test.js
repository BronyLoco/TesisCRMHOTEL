const request = require('supertest');
const app = require('../src/app');
const { User, sequelize } = require('../src/models');
const jwt = require('jsonwebtoken');

describe('Pruebas de Autenticación', () => {

    // Se ejecuta una vez antes de todos los tests
   beforeAll(async () => {
    // Forzamos la conexión y el sync solo para el test una vez
    await sequelize.authenticate();
    await sequelize.sync({ alter: true }); 
    await User.destroy({ where: {}, truncate: true, cascade: true });
    });

    // Se ejecuta después de todos los tests para cerrar la conexión
    afterAll(async () => {
        await sequelize.truncate({ cascade: true, restartIdentity: true });
        await sequelize.close();
    });

    const usuarioPrueba = {
        username: 'admin_test',
        email: 'admin@test.com',
        password: 'Password123!',
        fullName: 'Administrador de Pruebas',
        role: 'SUPERADMIN',
        tenantId: 'T001'
    };

    // TEST 1: Registro
    test('Debería registrar un nuevo usuario correctamente', async () => {
    const response = await request(app)
        .post('/api/auth/register')
        .send(usuarioPrueba);

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('message', 'Usuario creado con éxito');
    expect(response.body).toHaveProperty('userId');
    });

    // TEST 2: Login
    test('Debería obtener un token JWT al hacer login', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: usuarioPrueba.email,
                password: usuarioPrueba.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('token');

        // Verificamos que el token sea válido con jsonwebtoken
        const secreto = process.env.JWT_SECRET || 'TuPalabraSecretaSuperSegura123!';
        const decoded = jwt.verify(response.body.token, secreto);
        
        expect(decoded).toHaveProperty('email', usuarioPrueba.email);
        expect(decoded).toHaveProperty('role', usuarioPrueba.role);
    });

    // TEST 3: Login Fallido
    test('No debería permitir el ingreso con contraseña incorrecta', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: usuarioPrueba.email,
                password: 'ContrasenaErronea'
            });

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error');
    });
});
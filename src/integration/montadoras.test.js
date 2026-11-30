import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { connection } from '../../src/configs/Database.js';

describe('Montadoras', () => {
    beforeEach(async () => {
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE montadoras');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    });

    it('CT01 - Cadastrar montadora', async () => {
        const res = await request(app).post('/montadoras').send({ nome: 'Toyota', pais: 'Japão' });
        expect(res.status).toBe(201);
    });

    it('CT02 - Erro ao cadastrar sem nome', async () => {
        const res = await request(app).post('/montadoras').send({ nome: '', pais: 'Japão' });
        expect(res.status).toBe(500);
    });

    it('CT03 - Erro ao cadastrar sem país', async () => {
    const res = await request(app).post('/montadoras').send({ nome: 'Honda', pais: '' });
    expect(res.status).toBe(500);
});

    it('CT04 - Listar montadoras', async () => {
        await request(app).post('/montadoras').send({ nome: 'Ford', pais: 'EUA' });
        const res = await request(app).get('/montadoras');
        expect(res.status).toBe(200);
    });

    it('CT05 - Erro ao atualizar ID inexistente', async () => {
        const res = await request(app).put('/montadoras?id=9999').send({ nome: 'Teste', pais: 'Brasil' });
        expect(res.status).toBe(404);
    });

    it('CT06 - Atualizar montadora', async () => {
        const criada = await request(app).post('/montadoras').send({ nome: 'Fiat', pais: 'Itália' });
        const id = criada.body.data.insertId;

        const res = await request(app).put(`/montadoras?id=${id}`).send({ nome: 'Fiat Novo', pais: 'Itália' });
        expect(res.status).toBe(200);
    });

    it('CT07 - Excluir montadora', async () => {
        const criada = await request(app).post('/montadoras').send({ nome: 'Nissan', pais: 'Japão' });
        const id = criada.body.data.insertId;

        const res = await request(app).delete(`/montadoras/${id}`);
        expect(res.status).toBe(200);
    });

    it('CT08 - Erro ao excluir ID inexistente', async () => {
        const res = await request(app).delete('/montadoras/9999');
        expect(res.status).toBe(404);
    });
});
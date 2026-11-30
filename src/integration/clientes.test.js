import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { connection } from '../../src/configs/Database.js';
import { consultarCep } from '../../src/utils/consultarCep.js';

vi.mock('../../src/utils/consultarCep.js', () => ({
    consultarCep: vi.fn()
}));

describe('Clientes', () => {
    const cliente = {
        nome: 'Ana Silva',
        cpf: '12345678901',
        cep: '13170000',
        numero: '100',
        complemento: 'Casa'
    };

    beforeEach(async () => {
        consultarCep.mockResolvedValue({
            cep: '13170000',
            logradouro: 'Rua A',
            bairro: 'Centro',
            cidade: 'Sumaré',
            uf: 'SP'
        });

        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE clientes');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    });

    it('CT01 - Cadastrar cliente', async () => {
        const res = await request(app).post('/clientes').send(cliente);
        expect(res.status).toBe(201);
    });

  it('CT02 - Erro número vazio', async () => {
    const res = await request(app).post('/clientes').send({ ...cliente, numero: '' });
    expect(res.status).toBe(500);
});

    it('CT03 - Erro campos vazios', async () => {
        const res = await request(app).post('/clientes').send({ nome: '', cpf: '' });
        expect(res.status).toBe(500);
    });

    it('CT04 - Listar clientes', async () => {
        await request(app).post('/clientes').send(cliente);
        const res = await request(app).get('/clientes');
        expect(res.status).toBe(200);
    });

    it('CT05 - Erro CEP inválido', async () => {
        consultarCep.mockRejectedValueOnce(new Error('CEP inválido'));
        const res = await request(app).post('/clientes').send(cliente);
        expect(res.status).toBe(500);
    });

    it('CT06 - Atualizar cliente', async () => {
        const criado = await request(app).post('/clientes').send(cliente);
        const id = criado.body.data.insertId;

        const res = await request(app).put(`/clientes?id=${id}`).send({ ...cliente, nome: 'Ana Souza' });
        expect(res.status).toBe(200);
    });

    it('CT07 - Erro atualizar dados inválidos', async () => {
        const criado = await request(app).post('/clientes').send(cliente);
        const id = criado.body.data.insertId;

        const res = await request(app).put(`/clientes?id=${id}`).send({ ...cliente, nome: '' });
        expect(res.status).toBe(500);
    });

    it('CT08 - Excluir cliente', async () => {
        const criado = await request(app).post('/clientes').send(cliente);
        const id = criado.body.data.insertId;

        const res = await request(app).delete(`/clientes/${id}`);
        expect(res.status).toBe(200);
    });
});
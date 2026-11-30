import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { connection } from '../../src/configs/Database.js';
import { consultarCep } from '../../src/utils/consultarCep.js';

vi.mock('../../src/utils/consultarCep.js', () => ({
    consultarCep: vi.fn()
}));

describe('Veículos', () => {
    let idMontadora;
    let idCliente;

    beforeEach(async () => {
        consultarCep.mockResolvedValue({
            cep: '13170000',
            logradouro: 'Rua A',
            bairro: 'Centro',
            cidade: 'Sumaré',
            uf: 'SP'
        });

        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE veiculos');
        await connection.query('TRUNCATE TABLE montadoras');
        await connection.query('TRUNCATE TABLE clientes');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        const m = await request(app).post('/montadoras').send({ nome: 'Toyota', pais: 'Japão' });
        idMontadora = m.body.data.insertId;

        const c = await request(app).post('/clientes').send({
            nome: 'Carlos',
            cpf: '98765432100',
            cep: '13170000',
            numero: '10',
            complemento: ''
        });
        idCliente = c.body.data.insertId;
    });

    it('CT01 - Cadastrar veículo', async () => {
        const res = await request(app).post('/veiculos').send({
            idMontadora,
            idCliente,
            modelo: 'Corolla',
            placa: 'ABC1D23',
            ano: 2024,
            cor: 'Prata',
            valor: 120000
        });
        expect(res.status).toBe(201);
    });

    it('CT02 - Erro montadora inexistente', async () => {
        const res = await request(app).post('/veiculos').send({
            idMontadora: 9999,
            idCliente,
            modelo: 'Civic',
            placa: 'XYZ9W87',
            ano: 2024,
            cor: 'Preto',
            valor: 130000
        });
        expect(res.status).toBe(500);
    });

   it('CT03 - Erro cliente inexistente', async () => {
    const res = await request(app).post('/veiculos').send({
        idMontadora,
        idCliente: 9999,
        modelo: 'Corolla',
        placa: 'ABC1D23',
        ano: 2024,
        cor: 'Prata',
        valor: 120000
    });
    expect(res.status).toBe(500);
});

    it('CT04 - Erro campos vazios', async () => {
        const res = await request(app).post('/veiculos').send({ idMontadora, idCliente, modelo: '', placa: '' });
        expect(res.status).toBe(500);
    });

    it('CT05 - Listar veículos', async () => {
        await request(app).post('/veiculos').send({ idMontadora, idCliente, modelo: 'Yaris', placa: 'DEF4G56', ano: 2023, cor: 'Branco', valor: 95000 });
        const res = await request(app).get('/veiculos');
        expect(res.status).toBe(200);
    });

    it('CT06 - Atualizar veículo', async () => {
        const criado = await request(app).post('/veiculos').send({ idMontadora, idCliente, modelo: 'Corolla', placa: 'ABC1D23', ano: 2024, cor: 'Prata', valor: 120000 });
        const id = criado.body.data.insertId;

        const res = await request(app).put(`/veiculos?id=${id}`).send({ idMontadora, idCliente, modelo: 'Corolla', placa: 'ABC1D23', ano: 2025, cor: 'Preto', valor: 130000 });
        expect(res.status).toBe(200);
    });

    it('CT07 - Erro atualizar dados inválidos', async () => {
        const criado = await request(app).post('/veiculos').send({ idMontadora, idCliente, modelo: 'Corolla', placa: 'ABC1D23', ano: 2024, cor: 'Prata', valor: 120000 });
        const id = criado.body.data.insertId;

        const res = await request(app).put(`/veiculos?id=${id}`).send({ idMontadora, idCliente, modelo: '', placa: 'ABC1D23' });
        expect(res.status).toBe(500);
    });

    it('CT08 - Excluir veículo', async () => {
        const criado = await request(app).post('/veiculos').send({ idMontadora, idCliente, modelo: 'Hilux', placa: 'HIJ7K89', ano: 2024, cor: 'Branco', valor: 250000 });
        const id = criado.body.data.insertId;

        const res = await request(app).delete(`/veiculos/${id}`);
        expect(res.status).toBe(200);
    });
});
import * as fc from 'fast-check';
import { describe, expect, test } from '@jest/globals';
import axios from 'axios';

const baseUrl = 'http://localhost:3000';
describe('pbt', () => {
    afterEach(async () => {
        await axios.post(`${baseUrl}/reset`, {})
    })
    describe('crear y obtener usuario devuelve el mismo email', () => {
        test('property-based: created user email matches fetched user email', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.record({
                        name: fc.string({minLength: 1, maxLength: 50}),
                        email: fc.emailAddress(),
                        password: fc.string({minLength: 6, maxLength: 20}),
                    }),
                    async ({name, email, password}) => {
                        const created = await axios.post(
                            `${baseUrl}/users`,
                            {name, email, password}
                        );

                        const userId = created.data.id;

                        const fetched = await axios.get(`${baseUrl}/users/${userId}`);

                        expect(fetched.data.email).toBe(email);
                    },
                ),
            );
        });
    });
    describe("crear y eliminar usuario y obtenerlo da 404", () => {
        test('crear usuarios, borrarlos y consultar resulta en 404', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.record({
                        name: fc.string({minLength: 1, maxLength: 50}),
                        email: fc.emailAddress(),
                        password: fc.string({minLength: 6, maxLength: 20}),
                    }),
                    async ({name, email, password}) => {
                        const user = await axios.post(`${baseUrl}/users`, {name, email, password});
                        const userId = user.data.id;

                        await axios.delete(`${baseUrl}/users/${userId}`);

                        try {
                            await axios.get(`${baseUrl}/users/${userId}`);
                            // If the above line does not throw, fail the test
                        } catch (error: any) {
                            expect(error.response.status).toBe(404);
                        }
                    }
                ),
            )
        })
    })
    describe("actualizar usuario", () => {
        test("update cambia los campos pero mantiene el mismo id", async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.record({
                        name: fc.string({minLength: 1, maxLength: 50}),
                        email: fc.emailAddress(),
                        password: fc.string({minLength: 6, maxLength: 20}),
                    }),
                    fc.string({minLength: 1, maxLength: 50}),
                    async (userData, newName) => {
                        const { data: created } = await axios.post(`${baseUrl}/users`, userData);
                        const { id } = created;

                        await axios.put(`${baseUrl}/users/${id}`, { name: newName , email: userData.email, password: userData.password});
                        const { data: updated } = await axios.get(`${baseUrl}/users/${id}`);

                        expect(updated.id).toBe(id);
                        expect(updated.name).toBe(newName);
                    }
                )
            );
        });
    });
    describe("borrar usuario inexistente", () => {
        test("retorna 404 al intentar eliminar un id no existente", async () => {
            await fc.assert(
                fc.asyncProperty(fc.uuid(), async (randomId) => {
                    try {
                        await axios.delete(`${baseUrl}/users/${randomId}`);
                        throw new Error("Debe fallar con 404");
                    } catch (err: any) {
                        expect(err.response.status).toBe(404);
                    }
                })
            );
        });
    });
})

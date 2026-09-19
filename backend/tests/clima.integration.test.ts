import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';

// Dependencia QA opcional y externa al proyecto. Nunca abre la base de ECultivo.
test('migración reejecutable, conservación de datos, permisos y edición en PostgreSQL aislado',
  { skip: !process.env.CLIMA_TEST_PGLITE }, async () => {
    const require = createRequire(import.meta.url);
    const { PGlite } = require(process.env.CLIMA_TEST_PGLITE!);
    const memory = new PGlite();
    const migration = await readFile(new URL('../../database/migrations/20260919_clima.sql', import.meta.url), 'utf8');
    const owner = randomUUID(), other = randomUUID(), device = randomUUID(), place = randomUUID(), foreign = randomUUID();
    await memory.exec(`CREATE TABLE usuarios (id uuid PRIMARY KEY);
      CREATE TABLE dispositivos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), usuario_id uuid REFERENCES usuarios(id),
        alias text, mac_address text, especie_id uuid, image_url text, estado_activo boolean DEFAULT true);
      CREATE TABLE perfiles_medicion (dispositivo_id uuid REFERENCES dispositivos(id), tiempo timestamptz, hum_tierra real);`);
    await memory.exec(`CREATE TABLE especies (id uuid PRIMARY KEY, nombre_cientifico text);
      CREATE TABLE catalogo_sensores (id uuid PRIMARY KEY, codigo text UNIQUE);
      CREATE TABLE especie_parametros (especie_id uuid, sensor_id uuid, valor_optimo double precision);`);
    await memory.query('INSERT INTO usuarios VALUES ($1), ($2)', [owner, other]);
    await memory.query('INSERT INTO dispositivos (id, usuario_id, alias) VALUES ($1,$2,$3)', [device, owner, 'Planta anterior']);
    await memory.query('INSERT INTO perfiles_medicion VALUES ($1, NOW(), 30)', [device]);
    const before = await memory.query('SELECT * FROM dispositivos');
    await memory.exec(migration); await memory.exec(migration);
    const after = await memory.query('SELECT * FROM dispositivos');
    assert.equal(after.rows.length, before.rows.length);
    for (const key of Object.keys(before.rows[0])) assert.deepEqual(after.rows[0][key], before.rows[0][key]);
    assert.equal(after.rows[0].ubicacion_id, null);
    assert.equal((await memory.query('SELECT * FROM perfiles_medicion')).rows.length, 1);
    await memory.query(`INSERT INTO ubicaciones (id, usuario_id, nombre, latitud, longitud) VALUES
      ($1,$2,'Casa',19,-98), ($3,$4,'Ajeno',20,-99)`, [place, owner, foreign, other]);
    await assert.rejects(memory.query('UPDATE dispositivos SET ubicacion_id=$1 WHERE id=$2', [foreign, device]));
    await assert.rejects(memory.query("UPDATE dispositivos SET tipo_espacio='interior', recibe_lluvia=true WHERE id=$1", [device]));
    await assert.rejects(memory.query("UPDATE dispositivos SET tipo_espacio=NULL, recibe_lluvia=true WHERE id=$1", [device]));

    // Sustituye el pool antes de importar controladores/modelos. Ninguna consulta usa red.
    const { default: pool } = await import('../src/config/db.js');
    const original = pool.query;
    pool.query = (async (sql: string, args?: unknown[]) => {
      const result = await memory.query(sql, args);
      return { ...result, rowCount: result.rows.length || result.affectedRows || 0 };
    }) as typeof pool.query;
    try {
      const { climaDelCultivo, guardarUbicacionCultivo } = await import('../src/controllers/clima.controller.js');
      const { DispositivoModel } = await import('../src/models/Dispositivo.model.js');
      assert.equal(await climaDelCultivo(device, other), null);
      assert.equal((await climaDelCultivo(device, owner))?.ubicacion, null);
      async function put(user: string, ubicacion_id: string | null) {
        let status = 200; let body: any;
        const res = { status(value: number) { status = value; return this; }, json(value: unknown) { body = value; return this; } };
        await guardarUbicacionCultivo({ params: { id: device }, user: { id: user }, body: { ubicacion_id, tipo_espacio: 'exterior', recibe_lluvia: false } } as any, res as any);
        return { status, body };
      }
      assert.equal((await put(owner, foreign)).status, 400);
      assert.equal((await put(other, null)).status, 404);
      assert.equal((await put(owner, place)).status, 200);
      assert.equal((await memory.query('SELECT ubicacion_id FROM dispositivos WHERE id=$1', [device])).rows[0].ubicacion_id, place);
      assert.equal((await put(owner, null)).status, 200);
      const oldClient = await DispositivoModel.crear({ usuario_id: owner, mac_address: 'test1', alias: 'Sin clima' });
      assert.equal(oldClient.ubicacion_id, null);
      const newClient = await DispositivoModel.crear({ usuario_id: owner, mac_address: 'test2', alias: 'Con clima',
        configuracion_clima: { ubicacion_id: place, tipo_espacio: 'interior', recibe_lluvia: false } });
      assert.equal(newClient.ubicacion_id, place);
      assert.equal(newClient.tipo_espacio, 'interior');
    } finally { pool.query = original; await pool.end(); await memory.close(); }
  });

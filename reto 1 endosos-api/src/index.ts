import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { loadConfig } from './config/env';
import * as models from './models';
import { TypeOrmTemplateRepository } from './repositories/typeorm-template.repository';
import { createServer } from './server';

async function main() {
  const config = loadConfig();
  const dataSource = new DataSource({
    type: 'postgres',
    url: config.databaseUrl,
    ssl: config.dbSsl ? { rejectUnauthorized: false } : false,
    entities: Object.values(models),
    synchronize: false // el esquema lo gobiernan los scripts de db/
  });
  await dataSource.initialize();

  const server = await createServer({
    port: config.port,
    corsOrigin: config.corsOrigin,
    auth: { ...config.jwt, clientId: config.client.id, clientSecret: config.client.secret },
    templateRepository: new TypeOrmTemplateRepository(dataSource)
  });
  await server.start();
  console.log(`endosos-api escuchando en ${server.info.uri}`);

  const stop = async () => { await server.stop({ timeout: 5000 }); await dataSource.destroy(); process.exit(0); };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

main().catch((err) => { console.error(err); process.exit(1); });

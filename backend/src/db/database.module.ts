import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Pool } from 'pg';
import envConfig from '../config/env';
import { validate } from '../config/validation';
import { DB } from './db.token';

/**
 * Global PG pool. No ORM: the roadmap's "parameterized SQL / ORM" rule is
 * satisfied by parameterized SQL (ADRs/0002-raw-sql.md). Migrations are
 * applied by an init container that runs migrations/*.sql in order.
 */
@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
      validate,
    }),
  ],
  providers: [
    {
      provide: DB,
      inject: [envConfig.KEY],
      useFactory: (env: ReturnType<typeof envConfig>) => {
        const pool = new Pool({ connectionString: env.databaseUrl });
        pool.on('error', (err) => {
          // Prevent an idle-client error from taking down the process.
          // Logged raw; the pino logger is wired in main.ts.

          console.error('pg pool idle client error', err);
        });
        return pool;
      },
    },
  ],
  exports: [DB],
})
export class DatabaseModule {}

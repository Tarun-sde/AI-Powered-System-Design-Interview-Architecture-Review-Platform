import { Controller, Get, Inject } from '@nestjs/common';
import { DB } from '../db/db.token';
import { Pool } from 'pg';

@Controller('health')
export class HealthController {
  constructor(@Inject(DB) private readonly db: Pool) {}

  @Get()
  async check() {
    await this.db.query('select 1');
    return { status: 'ok', uptime: process.uptime() };
  }

  @Get('ready')
  async ready() {
    // Same as /health; kept distinct so a future startup gate (migrations,
    // warmups) can be added without touching the liveness probe.
    await this.db.query('select 1');
    return { status: 'ok' };
  }
}

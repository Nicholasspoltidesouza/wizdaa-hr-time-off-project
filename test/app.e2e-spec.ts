import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('TimeOffController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/time-off/sync/batch (POST)', () => {
    return request(app.getHttpServer())
      .post('/time-off/sync/batch')
      .expect(201);
  });

  it('/time-off/requests (POST)', async () => {
    await request(app.getHttpServer()).post('/time-off/sync/batch').expect(201);

    const response = await request(app.getHttpServer())
      .post('/time-off/requests')
      .send({
        employeeId: 'emp-1',
        locationId: 'loc-1',
        daysRequested: 2,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.employeeId).toBe('emp-1');
        expect(body.locationId).toBe('loc-1');
      });

    await request(app.getHttpServer())
      .get(
        `/time-off/balances/${response.body.employeeId}/${response.body.locationId}`,
      )
      .expect(200)
      .expect(({ body }) => {
        expect(body.availableDays).toBe(8);
      });
  });

  it('/time-off/requests/:requestId/approve (POST)', async () => {
    await request(app.getHttpServer()).post('/time-off/sync/batch').expect(201);

    const created = await request(app.getHttpServer())
      .post('/time-off/requests')
      .send({
        employeeId: 'emp-2',
        locationId: 'loc-1',
        daysRequested: 3,
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/time-off/requests/${created.body.id}/approve`)
      .expect(201)
      .expect(({ body }) => {
        expect(body.requestId).toBe(created.body.id);
        expect(body.status).toBe('APPROVED');
      });
  });

  it('syncs realtime after external HCM adjustment', async () => {
    await request(app.getHttpServer()).post('/hcm-mock/balances/reset').expect(201);

    await request(app.getHttpServer())
      .post('/hcm-mock/balances/adjust')
      .send({
        employeeId: 'emp-1',
        locationId: 'loc-1',
        deltaDays: 5,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.availableDays).toBe(15);
      });

    await request(app.getHttpServer())
      .post('/time-off/sync/realtime/emp-1/loc-1')
      .expect(201);

    await request(app.getHttpServer())
      .get('/time-off/balances/emp-1/loc-1')
      .expect(200)
      .expect(({ body }) => {
        expect(body.availableDays).toBe(15);
      });
  });

  it('syncs batch after seeded HCM balances', async () => {
    await request(app.getHttpServer()).post('/hcm-mock/balances/reset').expect(201);

    await request(app.getHttpServer())
      .post('/hcm-mock/balances/seed')
      .send({
        items: [
          {
            employeeId: 'emp-10',
            locationId: 'loc-7',
            availableDays: 22,
          },
        ],
      })
      .expect(201);

    await request(app.getHttpServer()).post('/time-off/sync/batch').expect(201);

    await request(app.getHttpServer())
      .get('/time-off/balances/emp-10/loc-7')
      .expect(200)
      .expect(({ body }) => {
        expect(body.availableDays).toBe(22);
      });
  });
});

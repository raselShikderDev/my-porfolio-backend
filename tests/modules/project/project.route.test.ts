import request from 'supertest';
import express from 'express';
import { projectRoute } from '../../../src/modules/project/project.route';
import { projectController } from '../../../src/modules/project/project.controller';
import { requestValidator } from '../../../src/middlewares/requestValidator';
import authCheck from '../../../src/middlewares/authCheck';
import { Role } from '../../../src/modules/users/user.interface';

// Mock dependencies
jest.mock('../../../src/middlewares/requestValidator', () => ({
  requestValidator: jest.fn(),
}));

jest.mock('../../../src/middlewares/authCheck', () => ({
  authCheck: jest.fn(),
}));

describe('Project Routes - Pagination Validation', () => {
  let app: express.Express;
  let mockController: jest.Mocked<typeof projectController>;

  beforeEach(() => {
    // Create express app with route
    app = express();
    app.use('/api/v1/project', projectRoute);

    // Mock controller methods
    mockController = {
      getAllProject: jest.fn(),
    } as any;

    // Mock middleware functions
    (authCheck as jest.Mock).mockReturnValue((req: any, res: any, next: any) => next());
    (requestValidator as jest.Mock).mockReturnValue((req: any, res: any, next: any) => next());
  });

  it('should validate query parameters for pagination endpoint', async () => {
    // Test invalid page parameter
    const response1 = await request(app).get('/all?page=0&limit=5');
    expect(response1.status).toBe(400);
    expect(response1.body.error).toContain('Page must be at least 1');

    // Test invalid limit parameter
    const response2 = await request(app).get('/all?page=1&limit=101');
    expect(response2.status).toBe(400);
    expect(response2.body.error).toContain('Limit must be between 1 and 100');

    // Test valid parameters pass validation
    const response3 = await request(app).get('/all?page=1&limit=10');
    expect(response3.status).not.toBe(400);
  });

  it('should apply authCheck middleware to protected routes', async () => {
    await request(app).get('/all?page=1&limit=10').send();

    expect(authCheck).toHaveBeenCalledWith(...Object.values(Role));
    expect(requestValidator).toHaveBeenCalled();
  });
});
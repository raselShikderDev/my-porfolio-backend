import { StatusCodes } from 'http-status-codes';
import { projectController } from '../../../src/modules/project/project.controller';
import { projectServices } from '../../../src/modules/project/project.service';
import { sendResonse } from '../../../src/utils/response';
import { NextFunction, Request, Response } from 'express';

// Mock dependencies
jest.mock('../../../src/modules/project/project.service', () => ({
  projectServices: {
    getAllProject: jest.fn(),
  },
}));

jest.mock('../../../src/utils/response', () => ({
  sendResonse: jest.fn(),
}));

describe('Project Controller - Pagination', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = { query: {} };
    mockResponse = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  it('should return paginated projects with metadata', async () => {
    const mockProjects = [
      { id: 1, title: 'Project 1' },
      { id: 2, title: 'Project 2' },
    ];
    const mockTotal = 2;
    const mockMeta = { page: 1, limit: 10, total: mockTotal, totalPage: 1 };

    (projectServices.getAllProject as jest.Mock).mockResolvedValue({
      data: mockProjects,
      meta: mockMeta,
    });

    await projectController.getAllProject(mockRequest as Request, mockResponse as Response, mockNext);

    expect(sendResonse).toHaveBeenCalledWith(mockResponse, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Project successfully retrieved',
      data: mockProjects,
      meta: mockMeta,
    });
  });

  it('should handle service errors', async () => {
    const mockError = new Error('Service error');
    (projectServices.getAllProject as jest.Mock).mockRejectedValue(mockError);

    await projectController.getAllProject(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(mockError);
  });
});
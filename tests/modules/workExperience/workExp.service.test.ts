/* Work Experience service tests with TDD approach */
import { StatusCodes } from 'http-status-codes';
import { workExpServices } from '../../../src/modules/workExperience/workExp.service';
import { prisma } from '../../../src/configs/db';
import AppError from '../../../src/errorHelper/error';

// Mock the database
jest.mock('../../../src/configs/db', () => ({
  prisma: {
    workExperince: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

const mockPrisma = prisma as any;

// Clear mocks between tests
beforeEach(() => {
  jest.clearAllMocks();
});

test('getAllWorkExp returns all experiences with pagination', async () => {
  const mockWorkExps = [
    {
      id: 1,
      title: 'Experience 1',
      descreption: 'Description 1',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      title: 'Experience 2',
      descreption: 'Description 2',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockCount = 2;

  mockPrisma.workExperince.findMany.mockResolvedValue(mockWorkExps);
  mockPrisma.workExperince.count.mockResolvedValue(mockCount);

  const result = await workExpServices.getAllWorkExp({
    page: 1,
    limit: 10,
    search: 'test',
  });

  expect(result.data).toHaveLength(2);
  expect(result.data).toEqual(mockWorkExps);
  expect(result.meta.total).toBe(mockCount);
  expect(mockPrisma.workExperince.findMany).toHaveBeenCalledWith({
    skip: 0,
    take: 10,
    orderBy: { createdAt: 'desc' },
    where: {
      AND: [
        {
          OR: [
            { title: { contains: 'test', mode: 'insensitive' } },
            { descreption: { contains: 'test', mode: 'insensitive' } },
          ],
        },
      ],
    },
  });
});

test('getAllWorkExp throws error when no experiences found', async () => {
  mockPrisma.workExperince.findMany.mockResolvedValue([]);
  mockPrisma.workExperince.count.mockResolvedValue(0);

  await expect(workExpServices.getAllWorkExp()).rejects.toThrow(
    new AppError(StatusCodes.NOT_FOUND, 'Work experiences not found')
  );
});

test('getAllWorkExp uses consistent limit and search', async () => {
  const mockWorkExps = [
    {
      id: 1,
      title: 'Experience 1',
      descreption: 'Description 1',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  const mockCount = 1;

  mockPrisma.workExperince.findMany.mockResolvedValue(mockWorkExps);
  mockPrisma.workExperince.count.mockResolvedValue(mockCount);

  await workExpServices.getAllWorkExp({
    page: 2,
    limit: 5,
    search: 'experience',
  });

  expect(mockPrisma.workExperince.findMany).toHaveBeenCalledWith({
    skip: 5,
    take: 5,
    orderBy: { createdAt: 'desc' },
    where: {
      AND: [
        {
          OR: [
            { title: { contains: 'experience', mode: 'insensitive' } },
            { descreption: { contains: 'experience', mode: 'insensitive' } },
          ],
        },
      ],
    },
  });
});
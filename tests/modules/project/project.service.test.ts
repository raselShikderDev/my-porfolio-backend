import { StatusCodes } from 'http-status-codes';
import { projectServices } from '../../../src/modules/project/project.service';
import { prisma } from '../../../src/configs/db';
import AppError from '../../../src/errorHelper/error';

// Mock the database
jest.mock('../../../src/configs/db', () => ({
  prisma: {
    project: {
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

test('getAllProject returns all projects with pagination', async () => {
  const mockProjects = [
    {
      id: 1,
      title: 'Project 1',
      description: 'Description 1',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      title: 'Project 2',
      description: 'Description 2',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockCount = 2;

  mockPrisma.project.findMany.mockResolvedValue(mockProjects);
  mockPrisma.project.count.mockResolvedValue(mockCount);

  const result = await projectServices.getAllProject({
    page: 1,
    limit: 10,
    search: 'test',
  });

  expect(result.data).toHaveLength(2);
  expect(result.data).toEqual(mockProjects);
  expect(result.meta.total).toBe(mockCount);
  expect(mockPrisma.project.findMany).toHaveBeenCalledWith({
    skip: 0,
    take: 10,
    orderBy: { createdAt: 'desc' },
    where: {
      AND: [
        {
          OR: [
            { title: { contains: 'test', mode: 'insensitive' } },
            { description: { contains: 'test', mode: 'insensitive' } },
          ],
        },
      ],
    },
  });
});

test('getAllProject uses consistent limit for all calls', async () => {
  const mockProjects = [
    {
      id: 1,
      title: 'Project 1',
      description: 'Description 1',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  const mockCount = 1;

  mockPrisma.project.findMany.mockResolvedValue(mockProjects);
  mockPrisma.project.count.mockResolvedValue(mockCount);

  await projectServices.getAllProject({
    page: 2,
    limit: 5,
    search: 'experience',
  });

  expect(mockPrisma.project.findMany).toHaveBeenCalledWith({
    skip: 5,
    take: 5,
    orderBy: { createdAt: 'desc' },
    where: {
      AND: [
        {
          OR: [
            { title: { contains: 'experience', mode: 'insensitive' } },
            { description: { contains: 'experience', mode: 'insensitive' } },
          ],
        },
      ],
    },
  });
});
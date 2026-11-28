import { StatusCodes } from 'http-status-codes';
import { prisma } from '../../configs/db';
import AppError from '../../errorHelper/error';
import { sanitizeRichText } from '../../utils/sanitize';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createProject = async (payload: any) => {
  // Sanitize rich text content
  if (payload.description) {
    payload.description = sanitizeRichText(payload.description);
  }

  const newProject = await prisma.project.create({
    data: payload,
  });
  if (!newProject) {
    throw new AppError(StatusCodes.BAD_GATEWAY, 'Failed to create a project');
  }
  return newProject;
};

// Get singel project
const getProject = async (id: number) => {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Project not found');
  }

  return project;
};

// get all project with pagination
const getAllProject = async (query?: {
  page?: number;
  limit?: number;
  search?: string;
  orderBy?: 'asc' | 'desc';
  orderField?: string;
}) => {
  const page = query?.page || 1;
  const limit = query?.limit || 10;
  const skip = (page - 1) * limit;

  const where: any = {
    AND: [
      query?.search && {
        OR: [
          { title: { contains: query.search, mode: 'insensitive' } },
          { description: { contains: query.search, mode: 'insensitive' } },
        ],
      },
    ].filter(Boolean),
  };

  const [allProject, allProjectCount] = await Promise.all([
    prisma.project.findMany({
      skip,
      take: limit,
      where,
      orderBy: query?.orderField
        ? { [query.orderField]: query?.orderBy || 'desc' }
        : { createdAt: 'desc' },
    }),
    prisma.project.count({ where }),
  ]);

  if (allProject.length === 0 && allProjectCount === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Projects not found');
  }

  return {
    data: allProject,
    meta: {
      page,
      limit,
      total: allProjectCount,
      totalPage: Math.ceil(allProjectCount / limit),
    },
  };
};

// Update a singe project
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const editProject = async (id: number, payload: Partial<any>) => {
  // Sanitize rich text content
  if (payload.description) {
    payload.description = sanitizeRichText(payload.description);
  }

  const updatedProject = await prisma.project.update({
    where: { id },
    data: payload,
  });
  if (!updatedProject) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Project not found');
  }

  return updatedProject;
};

const removeProject = async (id: number) => {
  const deletedProject = await prisma.project.delete({ where: { id } });
  if (!deletedProject) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      'Delation of project is failed',
    );
  }
  return deletedProject;
};

export const projectServices = {
  createProject,
  editProject,
  getProject,
  getAllProject,
  removeProject,
};
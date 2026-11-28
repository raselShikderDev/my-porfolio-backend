import { StatusCodes } from 'http-status-codes';
import { prisma } from '../../configs/db';
import AppError from '../../errorHelper/error';
import { sanitizeRichText } from '../../utils/sanitize';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createWorkExp = async (payload: any) => {
  // Sanitize rich text content
  if (payload.descreption) {
    payload.descreption = sanitizeRichText(payload.descreption);
  }

  const newWorkExp = await prisma.workExperince.create({
    data: payload,
  });

  if (!newWorkExp) {
    throw new AppError(
      StatusCodes.BAD_GATEWAY,
      'Failed to create Work experince',
    );
  }
  return newWorkExp;
};

// Get singel WorkExp
const getWorkExp = async (id: number) => {
  const WorkExp = await prisma.workExperince.findUnique({ where: { id } });
  if (!WorkExp) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Work experince not found');
  }

  return WorkExp;
};

// get all WorkExp with pagination
const getAllWorkExp = async (query: {
  page?: number;
  limit?: number;
  search?: string;
  orderBy?: 'asc' | 'desc';
  orderField?: string;
} = {}) => {
  const page = query?.page || 1;
  const limit = query?.limit || 10;
  const skip = (page - 1) * limit;

  const where: any = {
    AND: [
      query?.search && {
        OR: [
          { title: { contains: query.search, mode: 'insensitive' } },
          { descreption: { contains: query.search, mode: 'insensitive' } },
        ],
      },
    ].filter(Boolean),
  };

  const [allWorkExp, totalWorkExpCount] = await Promise.all([
    prisma.workExperince.findMany({
      skip,
      take: limit,
      where,
      orderBy: query?.orderField
        ? { [query.orderField]: query?.orderBy || 'desc' }
        : { createdAt: 'desc' },
    }),
    prisma.workExperince.count({ where }),
  ]);

  if (allWorkExp.length === 0 && totalWorkExpCount === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Work experiences not found');
  }

  return {
    data: allWorkExp,
    total: totalWorkExpCount,
    meta: {
      page,
      limit,
      total: totalWorkExpCount,
      totalPage: Math.ceil(totalWorkExpCount / limit),
    },
  };
};

// Update a singe WorkExp
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const editWorkExp = async (id: number, payload: Partial<any>) => {
  // Sanitize rich text content
  if (payload.descreption) {
    payload.descreption = sanitizeRichText(payload.descreption);
  }

  const updatedWorkExp = await prisma.workExperince.update({
    where: { id },
    data: payload,
  });
  if (!updatedWorkExp) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Work Experince not found');
  }

  return updatedWorkExp;
};

const removeWorkExp = async (id: number) => {
  const deletedWorkExp = await prisma.workExperince.delete({ where: { id } });
  if (!deletedWorkExp) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      'Delation of Work Experince is failed',
    );
  }
  return deletedWorkExp;
};

export const workExpServices = {
  createWorkExp,
  editWorkExp,
  getWorkExp,
  getAllWorkExp,
  removeWorkExp,
};
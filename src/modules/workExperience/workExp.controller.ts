/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from 'express';
import { sendResonse } from '../../utils/response';
import { StatusCodes } from 'http-status-codes';
import { asyncFunc } from '../../utils/asyncFync';
import { workExpServices } from './workExp.service';

// Creating a WorkExp
const createWorkExp = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {

    const newWorkExp = await workExpServices.createWorkExp(req.body);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.CREATED,
      message: 'New Work experince successfully created',
      data: newWorkExp,
    });
  },
);

// Edit a WorkExp
const editWorkExp = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const WorkExpId = Number(req.params.id);
    const newWorkExp = await workExpServices.editWorkExp(WorkExpId, req.body);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Work experince successfully edited',
      data: newWorkExp,
    });
  },
);

// get a WorkExp
const removeWorkExp = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = Number(req.params.id);
    const newWorkExp = await workExpServices.removeWorkExp(userId);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Work experince successfully deleted',
      data: newWorkExp,
    });
  },
);

// get a WorkExp
const getWorkExp = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const WorkExpId = Number(req.params.id);
    const newWorkExp = await workExpServices.getWorkExp(WorkExpId);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Work experince successfully retrived',
      data: newWorkExp,
    });
  },
);

// get all WorkExp with pagination
const getAllWorkExp = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const { page = 1, limit = 10, search } = req.query;

    const workExp = await workExpServices.getAllWorkExp({
      page: Number(page),
      limit: Number(limit),
      search: search as string,
    });

    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Works experinces successfully retrieved',
      data: workExp.data,
      meta: {
        page: workExp.meta.page,
        limit: workExp.meta.limit,
        total: workExp.meta.total,
        totalPage: workExp.meta.totalPage,
      },
    });
  },
);

export const workExpController = {
  createWorkExp,
  editWorkExp,
  getWorkExp,
  getAllWorkExp,
  removeWorkExp,
};
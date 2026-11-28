/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from 'express';
import { sendResonse } from '../../utils/response';
import { StatusCodes } from 'http-status-codes';
import { asyncFunc } from '../../utils/asyncFync';
import { projectServices } from './project.service';

// Creating a project
const createProject = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const newProject = await projectServices.createProject(req.body);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.CREATED,
      message: 'New project successfully created',
      data: newProject,
    });
  },
);

// Edit a project
const editProject = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const projectId = Number(req.params.id);
    const newProject = await projectServices.editProject(projectId, req.body);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Project successfully edited',
      data: newProject,
    });
  },
);

// get a project
const removeProject = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const projectId = Number(req.params.id);
    const deletedProject = await projectServices.removeProject(projectId);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Project successfully deleted',
      data: deletedProject,
    });
  },
);

// get a project
const getProject = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const projectId = Number(req.params.id);
    const newProject = await projectServices.getProject(projectId);
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Project successfully retrived',
      data: newProject,
    });
  },
);

// get all project
const getAllProject = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    // Extract pagination parameters from request query
    const { page = 1, limit = 10, search } = req.query;

    // Call service with pagination parameters
    const projects = await projectServices.getAllProject({
      page: Number(page),
      limit: Number(limit),
      search: search as string,
    });

    // Send formatted response with full metadata
    sendResonse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: 'Project successfully retrieved',
      data: projects.data,
      meta: {
        page: projects.meta.page,
        limit: projects.meta.limit,
        total: projects.meta.total,
        totalPage: projects.meta.totalPage,
      },
    });
  },
);

export const projectController = {
  createProject,
  editProject,
  getProject,
  getAllProject,
  removeProject,
};
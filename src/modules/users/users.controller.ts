import { Request, Response } from 'express';
import { UserService } from './users.service';

export class UserController {
  constructor(private readonly service: UserService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const user = await this.service.create(req.body, req.auth!);
    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      instituteId: user.instituteId
    });
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const users = await this.service.list(req.auth!);
    res.status(200).json(
      users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        instituteId: user.instituteId,
        createdAt: user.createdAt
      }))
    );
  };
}

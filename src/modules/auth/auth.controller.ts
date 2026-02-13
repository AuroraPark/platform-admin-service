import { Request, Response } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password, role, instituteId } = req.body;
    const response = await this.service.register({ name, email, password, role, instituteId });
    res.status(201).json(response);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;
    const response = await this.service.login(email, password);
    res.status(200).json(response);
  };

  me = async (req: Request, res: Response): Promise<void> => {
    const response = await this.service.me(req.auth!.userId);
    res.status(200).json(response);
  };
}

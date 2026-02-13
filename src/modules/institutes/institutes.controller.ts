import { Request, Response } from 'express';
import { InstituteService } from './institutes.service';

export class InstituteController {
  constructor(private readonly service: InstituteService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const { name, code, planType } = req.body;
    const institute = await this.service.create(name, code, planType);
    res.status(201).json(institute);
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const actor = req.auth!;
    const institutes = await this.service.list(actor);
    res.status(200).json(institutes);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const institute = await this.service.update(req.params.id, req.body, req.auth!);
    res.status(200).json(institute);
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    await this.service.delete(req.params.id);
    res.status(204).send();
  };
}

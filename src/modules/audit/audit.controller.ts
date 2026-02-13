import { Request, Response } from 'express';
import { AuditService } from './audit.service';

export class AuditController {
  constructor(private readonly service: AuditService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const result = await this.service.listAudit({ page, limit });
    res.status(200).json(result);
  };

  listByFlag = async (req: Request, res: Response): Promise<void> => {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const result = await this.service.listAuditByFlag(req.params.flagKey, { page, limit });
    res.status(200).json(result);
  };
}

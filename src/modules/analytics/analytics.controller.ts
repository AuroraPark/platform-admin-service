import { Request, Response } from 'express';
import { AnalyticsService } from './analytics.service';

export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  getStudentStatistics = async (req: Request, res: Response): Promise<void> => {
    const instituteId = req.query.instituteId as string | undefined;
    const response = await this.service.getStudentStatistics(req.auth!, instituteId);
    res.status(200).json(response);
  };

  getMonitoring = async (req: Request, res: Response): Promise<void> => {
    const instituteId = req.query.instituteId as string | undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const response = await this.service.getMonitoring(req.auth!, instituteId, limit);
    res.status(200).json(response);
  };
}

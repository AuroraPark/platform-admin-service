import { Request, Response } from 'express';
import { FeatureFlagService } from './feature-flags.service';

export class FeatureFlagController {
  constructor(private readonly service: FeatureFlagService) {}

  createFlag = async (req: Request, res: Response): Promise<void> => {
    const response = await this.service.createFlag(req.auth!, req.body);
    res.status(201).json(response);
  };

  fetchFlags = async (req: Request, res: Response): Promise<void> => {
    const response = await this.service.fetchFlags(req.auth!, req.query.instituteId as string | undefined);
    res.status(200).json(response);
  };

  toggleFlag = async (req: Request, res: Response): Promise<void> => {
    const response = await this.service.toggleFlag(req.auth!, {
      instituteId: req.body.instituteId,
      flagKey: req.params.flagKey,
      enabled: req.body.enabled
    });

    res.status(200).json(response);
  };

  updateFlag = async (req: Request, res: Response): Promise<void> => {
    const response = await this.service.updateFlag(req.auth!, {
      flagKey: req.params.flagKey,
      name: req.body.name,
      description: req.body.description,
      enabled: req.body.enabled,
      percentage: req.body.percentage,
      targetUserIds: req.body.targetUserIds
    });

    res.status(200).json(response);
  };
}

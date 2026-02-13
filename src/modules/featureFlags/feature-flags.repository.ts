import { InstituteFeatureFlag } from '@prisma/client';
import { prisma } from '../../infrastructure/database/prisma.client';

export class FeatureFlagRepository {
  getOverrides(instituteId: string): Promise<InstituteFeatureFlag[]> {
    return prisma.instituteFeatureFlag.findMany({ where: { instituteId } });
  }

  async upsertOverride(input: {
    instituteId: string;
    flagKey: string;
    enabled: boolean;
    updatedById: string;
  }): Promise<InstituteFeatureFlag> {
    return prisma.instituteFeatureFlag.upsert({
      where: {
        instituteId_flagKey: {
          instituteId: input.instituteId,
          flagKey: input.flagKey
        }
      },
      create: input,
      update: {
        enabled: input.enabled,
        updatedById: input.updatedById
      }
    });
  }

  instituteExists(id: string): Promise<boolean> {
    return prisma.institute
      .findUnique({ where: { id }, select: { id: true } })
      .then((institute) => Boolean(institute));
  }
}

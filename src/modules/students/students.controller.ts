import { Request, Response } from 'express';
import { StudentService } from './students.service';

export class StudentController {
  constructor(private readonly service: StudentService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const student = await this.service.create(req.body, req.auth!);
    res.status(201).json({
      id: student.id,
      instituteId: student.instituteId,
      studentCode: student.studentCode,
      name: student.name,
      track: student.track,
      completionRate: student.completionRate,
      isActive: student.isActive,
      createdAt: student.createdAt
    });
  };
}

import { SectionDto } from '@tmdjr/document-contracts';
import {
  AssessmentTestDto,
  TestQuestionDto,
} from '@tmdjr/service-nestjs-assessment-test-contracts';

export type AssessmentSection = Pick<SectionDto, '_id' | 'sectionTitle'>;

export type AssessmentSubject = AssessmentTestDto['subject'];
// The wizard uses this option locally. The service allocates the actual section ID.
export const NEW_SUBJECT = '__new_subject__';
export type AssessmentTestPayload = {
  isEntryAssessment?: boolean;
  name: string;
  subject?: AssessmentSubject;
  sectionTitle: string;
  level: number;
  testQuestions: TestQuestionDto[];
};
export type CreateAssessmentTestPayload = AssessmentTestPayload;
export type UpdateAssessmentTestPayload = AssessmentTestPayload & {
  _id: string;
  __v: number;
};

// Temporary additive compatibility until the next generated contract release.
export type AdminAssessment = AssessmentTestDto & {
  hasAttempts?: boolean;
  isEntryAssessment?: boolean;
};

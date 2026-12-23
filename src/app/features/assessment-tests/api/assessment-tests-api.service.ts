import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { AdminAssessment } from '../models/assessment-test';
import { Observable } from 'rxjs';
import {
  CreateAssessmentTestPayload,
  UpdateAssessmentTestPayload,
} from '../models/assessment-test';
export type {
  CreateAssessmentTestPayload,
  UpdateAssessmentTestPayload,
} from '../models/assessment-test';

@Injectable({ providedIn: 'root' })
export class AssessmentTestsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.assessmentTestsApiBaseUrl;

  list$(): Observable<AdminAssessment[]> {
    return this.http.get<AdminAssessment[]>(this.baseUrl);
  }

  get$(id: string): Observable<AdminAssessment> {
    return this.http.get<AdminAssessment>(`${this.baseUrl}/${id}`);
  }

  create$(payload: CreateAssessmentTestPayload): Observable<AdminAssessment> {
    return this.http.post<AdminAssessment>(this.baseUrl, payload);
  }

  update$(payload: UpdateAssessmentTestPayload): Observable<AdminAssessment> {
    return this.http.patch<AdminAssessment>(this.baseUrl, payload);
  }

  delete$(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

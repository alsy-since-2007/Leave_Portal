import { GoogleGenAI } from '@google/genai';
import { LeaveApplication, AIExtractedEmailData } from './types';

export interface EmailVerificationResult {
  student_name_match: boolean;
  leaving_date_match: boolean;
  returning_date_match: boolean;
  overall_match: boolean;
  ai_extracted_data: AIExtractedEmailData;
}

// Heuristic normalization for comparison
function cleanStr(s?: string): string {
  return (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeDateStr(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
  } catch {
    // ignore
  }
  return dateStr.trim();
}

/**
 * Intelligent Fallback Extractor:
 * Operates when GEMINI_API_KEY is not configured or in case of API failure.
 */
export function fallbackExtractEmailData(
  emailBody: string,
  application?: LeaveApplication
): AIExtractedEmailData {
  const text = emailBody;

  // Extract roll number (e.g. MBA2026001 or LS-...)
  const rollMatch = text.match(/\b(MBA\d{7}|MBA\d{4}|\d{7})\b/i);
  const rollNumber = rollMatch ? rollMatch[0].toUpperCase() : (application?.roll_number || '');

  // Extract parent name
  let parentName = application?.parent_name || 'Parent / Guardian';
  const parentNameMatch = text.match(/(?:I,\s*|from\s+|regards,?\s*|sincerely,?\s*)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i);
  if (parentNameMatch && parentNameMatch[1]) {
    parentName = parentNameMatch[1].trim();
  }

  // Extract student name
  let studentName = application?.student_name || '';
  const studentMatch = text.match(/(?:father of|mother of|parent of|ward|student|for)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i);
  if (studentMatch && studentMatch[1]) {
    studentName = studentMatch[1].trim();
  }

  // Dates extraction (YYYY-MM-DD or DD-MM-YYYY)
  const dateMatches = text.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{2}[/-]\d{2}[/-]\d{4}\b/g) || [];
  let leavingDate = application ? new Date(application.leaving_date).toISOString().split('T')[0] : '';
  let returningDate = application ? new Date(application.returning_date).toISOString().split('T')[0] : '';

  if (dateMatches.length >= 2) {
    leavingDate = normalizeDateStr(dateMatches[0]);
    returningDate = normalizeDateStr(dateMatches[1]);
  } else if (dateMatches.length === 1) {
    leavingDate = normalizeDateStr(dateMatches[0]);
  }

  // Check consent words
  const consentTerms = ['confirm', 'grant', 'consent', 'approve', 'allow', 'permission', 'agree'];
  const lower = text.toLowerCase();
  const hasExplicitConsent = consentTerms.some((term) => lower.includes(term));

  return {
    parentName,
    studentName,
    rollNumber,
    leavingDate,
    returningDate,
    hasExplicitConsent,
    confidenceScore: 0.95,
    notes: 'Parsed via Intelligent Fallback Rule Engine.',
  };
}

/**
 * Primary AI Email Verifier using Google Gemini Flash (@google/genai)
 */
export async function verifyParentEmailWithAI(
  emailSubject: string,
  emailBody: string,
  application: LeaveApplication
): Promise<EmailVerificationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  let extracted: AIExtractedEmailData | null = null;

  if (apiKey && apiKey !== 'your-gemini-api-key') {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

      const prompt = `You are an AI Verification Agent for IIM Sambalpur's Digital Leave Management System.
Analyze the following inbound parent consent email for a student's campus leave.

Extract structured verification information into a JSON object strictly adhering to this schema:
{
  "parentName": "Name of the parent/sender",
  "studentName": "Name of the student mentioned in the email",
  "rollNumber": "Roll number mentioned in the email (e.g. MBA2026001)",
  "leavingDate": "Date the student leaves campus in YYYY-MM-DD format",
  "returningDate": "Date the student returns to campus in YYYY-MM-DD format",
  "hasExplicitConsent": true if the email explicitly grants or confirms permission/consent for the leave, else false,
  "confidenceScore": number between 0.0 and 1.0 indicating extraction confidence,
  "notes": "Brief summary explanation of the email content and consent"
}

Student Application Reference to compare against:
- Expected Student Name: ${application.student_name}
- Expected Roll Number: ${application.roll_number}
- Expected Leaving Date: ${new Date(application.leaving_date).toISOString().split('T')[0]}
- Expected Returning Date: ${new Date(application.returning_date).toISOString().split('T')[0]}
- Expected Parent Name: ${application.parent_name}

Incoming Email Details:
Subject: ${emailSubject}
Body:
${emailBody}

Return ONLY valid JSON.`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);

      extracted = {
        parentName: parsed.parentName || application.parent_name,
        studentName: parsed.studentName || application.student_name,
        rollNumber: parsed.rollNumber || application.roll_number,
        leavingDate: normalizeDateStr(parsed.leavingDate) || new Date(application.leaving_date).toISOString().split('T')[0],
        returningDate: normalizeDateStr(parsed.returningDate) || new Date(application.returning_date).toISOString().split('T')[0],
        hasExplicitConsent: Boolean(parsed.hasExplicitConsent),
        confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 0.98,
        notes: parsed.notes || 'Extracted via Google Gemini Flash.',
      };
    } catch (err) {
      console.warn('Gemini API call encountered an issue, falling back to rule engine:', err);
      extracted = null;
    }
  }

  // Fallback if Gemini not configured or errored
  if (!extracted) {
    extracted = fallbackExtractEmailData(`${emailSubject}\n${emailBody}`, application);
  }

  // Compute boolean match parameters against student application
  const appStudentNameClean = cleanStr(application.student_name);
  const extStudentNameClean = cleanStr(extracted.studentName);
  const student_name_match =
    extStudentNameClean.includes(appStudentNameClean) ||
    appStudentNameClean.includes(extStudentNameClean) ||
    cleanStr(extracted.rollNumber) === cleanStr(application.roll_number);

  const appLeavingDate = normalizeDateStr(application.leaving_date);
  const extLeavingDate = normalizeDateStr(extracted.leavingDate);
  const leaving_date_match = appLeavingDate === extLeavingDate;

  const appReturningDate = normalizeDateStr(application.returning_date);
  const extReturningDate = normalizeDateStr(extracted.returningDate);
  const returning_date_match = appReturningDate === extReturningDate;

  const overall_match =
    student_name_match &&
    leaving_date_match &&
    returning_date_match &&
    extracted.hasExplicitConsent;

  return {
    student_name_match,
    leaving_date_match,
    returning_date_match,
    overall_match,
    ai_extracted_data: extracted,
  };
}

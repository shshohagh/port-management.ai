// Validation constants synced verbatim with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  UNIT_MAX: 64,
  BRANCH_MAX: 64,
  CATEGORY_MAX: 64,
  CAUSE_MAX: 64,
  DATE_MIN: 4,
  DATE_MAX: 32,
  NOTES_MAX: 500,
  TITLE_MIN: 3,
  TITLE_MAX: 140,
  CODE_MIN: 3,
  CODE_MAX: 40,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 150,
  PHONE_MAX: 32,
  PHONE_PATTERN: /^[+]?[\d\s()-]{7,20}$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

export function sanitizeId(input: string): string {
  const cleaned = input.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, BLUEPRINT_LIMITS.ID_MAX);
  return cleaned || `item-${Date.now()}`;
}

export function validateRequired(value: string, label: string, maxLen: number, minLen = 1): string | null {
  const trimmed = value.trim();
  if (trimmed.length < minLen) {
    return minLen === 1
      ? `${label} is required.`
      : `${label} must be at least ${minLen} characters.`;
  }
  if (trimmed.length > maxLen) {
    return `${label} must be at most ${maxLen} characters.`;
  }
  return null;
}

export function validateNumberRange(value: string | number, label: string, min: number, max: number): string | null {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return `${label} must be a valid number.`;
  }
  if (num < min || num > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return null;
}

export function validatePhone(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return null;
  if (trimmed.length > BLUEPRINT_LIMITS.PHONE_MAX || !BLUEPRINT_LIMITS.PHONE_PATTERN.test(trimmed)) {
    return 'Enter a valid phone number (7–20 digits).';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (trimmed.length > BLUEPRINT_LIMITS.EMAIL_MAX || !BLUEPRINT_LIMITS.EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export interface BreakdownFormInput {
  unit: string;
  branch: string;
  category: string;
  division: string;
  status: string;
  cause: string;
  inspectionDate: string;
  severity: string;
  notes?: string;
}

export function validateBreakdownForm(input: BreakdownFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const unitErr = validateRequired(input.unit, 'Unit', BLUEPRINT_LIMITS.UNIT_MAX);
  if (unitErr) errors.unit = unitErr;
  const branchErr = validateRequired(input.branch, 'Branch', BLUEPRINT_LIMITS.BRANCH_MAX);
  if (branchErr) errors.branch = branchErr;
  const catErr = validateRequired(input.category, 'Equipment category', BLUEPRINT_LIMITS.CATEGORY_MAX);
  if (catErr) errors.category = catErr;
  const dateErr = validateRequired(input.inspectionDate, 'Inspection date', BLUEPRINT_LIMITS.DATE_MAX, BLUEPRINT_LIMITS.DATE_MIN);
  if (dateErr) errors.inspectionDate = dateErr;
  if (input.notes && input.notes.trim().length > BLUEPRINT_LIMITS.NOTES_MAX) {
    errors.notes = `Notes must be at most ${BLUEPRINT_LIMITS.NOTES_MAX} characters.`;
  }
  return errors;
}

export interface WorkOrderFormInput {
  code: string;
  unit: string;
  branch: string;
  title: string;
  assignedTo: string;
  dueDate: string;
}

export function validateWorkOrderForm(input: WorkOrderFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const codeErr = validateRequired(input.code, 'Work Order code', BLUEPRINT_LIMITS.CODE_MAX, BLUEPRINT_LIMITS.CODE_MIN);
  if (codeErr) errors.code = codeErr;
  const unitErr = validateRequired(input.unit, 'Unit', BLUEPRINT_LIMITS.UNIT_MAX);
  if (unitErr) errors.unit = unitErr;
  const branchErr = validateRequired(input.branch, 'Branch', BLUEPRINT_LIMITS.BRANCH_MAX);
  if (branchErr) errors.branch = branchErr;
  const titleErr = validateRequired(input.title, 'Title', BLUEPRINT_LIMITS.TITLE_MAX, BLUEPRINT_LIMITS.TITLE_MIN);
  if (titleErr) errors.title = titleErr;
  const assigneeErr = validateRequired(input.assignedTo, 'Assigned technician', BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
  if (assigneeErr) errors.assignedTo = assigneeErr;
  const dueErr = validateRequired(input.dueDate, 'Due date', BLUEPRINT_LIMITS.DATE_MAX, BLUEPRINT_LIMITS.DATE_MIN);
  if (dueErr) errors.dueDate = dueErr;
  return errors;
}

export interface InspectionFormInput {
  unit: string;
  category: string;
  branch: string;
  inspectorName: string;
  inspectionDate: string;
  score: string | number;
  notes?: string;
}

export function validateInspectionForm(input: InspectionFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const unitErr = validateRequired(input.unit, 'Unit', BLUEPRINT_LIMITS.UNIT_MAX);
  if (unitErr) errors.unit = unitErr;
  const catErr = validateRequired(input.category, 'Equipment category', BLUEPRINT_LIMITS.CATEGORY_MAX);
  if (catErr) errors.category = catErr;
  const branchErr = validateRequired(input.branch, 'Branch', BLUEPRINT_LIMITS.BRANCH_MAX);
  if (branchErr) errors.branch = branchErr;
  const inspErr = validateRequired(input.inspectorName, 'Inspector name', BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
  if (inspErr) errors.inspectorName = inspErr;
  const dateErr = validateRequired(input.inspectionDate, 'Inspection date', BLUEPRINT_LIMITS.DATE_MAX, BLUEPRINT_LIMITS.DATE_MIN);
  if (dateErr) errors.inspectionDate = dateErr;
  const scoreErr = validateNumberRange(input.score, 'Readiness score', 0, 100);
  if (scoreErr) errors.score = scoreErr;
  if (input.notes && input.notes.trim().length > BLUEPRINT_LIMITS.NOTES_MAX) {
    errors.notes = `Notes must be at most ${BLUEPRINT_LIMITS.NOTES_MAX} characters.`;
  }
  return errors;
}

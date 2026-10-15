const STATUS_MESSAGES = {
  400: 'That request could not be processed. Please check your input and try again.',
  401: 'Your session has expired. Please log in again.',
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: 'This already exists. Please use a different value.',
  422: 'Please check the highlighted fields and try again.',
  429: 'Too many attempts. Please wait a moment and try again.',
};

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';
const SERVER_ERROR_MESSAGE = 'Something went wrong on our end. Please try again in a moment.';

// Backend error bodies sometimes leak internals (stack traces, driver
// errors). Anything that looks technical is replaced with a generic,
// end-user-friendly message instead of being shown verbatim.
const TECHNICAL_PATTERNS = [
  /traceback/i,
  /sqlalchemy/i,
  /psycopg2/i,
  /stack trace/i,
  /exception/i,
  /\.py"?,? line \d+/i,
  /integrityerror/i,
  /dataerror/i,
  /valueerror/i,
  /nonetype/i,
];

function looksTechnical(text) {
  return TECHNICAL_PATTERNS.some((pattern) => pattern.test(text));
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// FastAPI validation errors come back as detail: [{ loc, msg, type }, ...].
// Turn the first one into a plain-language sentence instead of stringifying
// the whole array (which renders as the literal text "[object Object]").
function friendlyValidationMessage(detail) {
  const first = detail[0];
  if (!first || !first.msg) return STATUS_MESSAGES[422];

  const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : null;
  const label = typeof field === 'string' ? capitalize(field.replace(/_/g, ' ')) : null;

  return label ? `${label}: ${first.msg}` : first.msg;
}

export function extractFriendlyMessage(status, body) {
  const detail = body?.detail;

  if (Array.isArray(detail) && detail.length > 0) {
    return friendlyValidationMessage(detail);
  }

  if (typeof detail === 'string' && detail.trim() && !looksTechnical(detail)) {
    return detail;
  }

  if (status >= 500) return SERVER_ERROR_MESSAGE;

  return STATUS_MESSAGES[status] || DEFAULT_MESSAGE;
}

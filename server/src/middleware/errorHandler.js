import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

// Any route that does not exist.
export function notFound(req, res, next) {
  next(ApiError.notFound(`მისამართი ვერ მოიძებნა: ${req.method} ${req.originalUrl}`));
}

// One place that turns every error into the same JSON shape: { error, details? }.
// Express 5 sends errors thrown in async handlers here automatically.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message;
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'შეამოწმე შეყვანილი მონაცემები.';
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'არასწორი იდენტიფიკატორი.';
  } else if (err?.code === 11000) {
    status = 409;
    message = 'ეს ელფოსტა უკვე რეგისტრირებულია.';
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    message = 'არასწორი JSON.';
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    message = 'მოთხოვნა ძალიან დიდია.';
  } else if (!(err instanceof ApiError) && status === 500) {
    console.error(err);
    message = 'სერვერზე შეცდომა მოხდა. სცადე ცოტა ხანში.'; // do not leak internals
  }

  res.status(status).json({
    error: message,
    ...(details ? { details } : {}),
    ...(env.nodeEnv === 'development' && status === 500 ? { stack: err.stack } : {}),
  });
}

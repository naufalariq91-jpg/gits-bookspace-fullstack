export class HttpError extends Error {
    constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}
export const ok = (res, data, status = 200, meta) => res.status(status).json({ success: true, data, ...(meta ? { meta } : {}) });
export function errorHandler(err, req, res, next) {
    if (res.headersSent)
        return next(err);
    let status = 500, message = 'Internal server error', details;
    if (err.name === 'ZodError') {
        status = 400;
        message = 'Validation failed';
        details = err.issues.map(i => ({ field: i.path.join('.') || 'request', message: i.message }));
    }
    else if (err instanceof HttpError) {
        ({ status, message, details } = err);
    }
    else if (err.code === 'P2002') {
        status = 409;
        message = 'A record with this unique value already exists';
    }
    else if (err.code === 'P2003') {
        status = 409;
        message = 'Related record is missing or still in use';
    }
    else if (err.code === 'P2025') {
        status = 404;
        message = 'Record not found';
    }
    else if (err.type === 'entity.parse.failed') {
        status = 400;
        message = 'Invalid JSON';
    }
    else if (err.type === 'entity.too.large') {
        status = 413;
        message = 'Request body too large';
    }
    else
        console.error(err);
    res.status(status).json({ success: false, message, ...(details ? { details } : {}) });
}

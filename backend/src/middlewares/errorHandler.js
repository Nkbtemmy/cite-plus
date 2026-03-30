export function notFoundHandler(req, res, _next) {
    res.status(404).json({
        status: 404,
        error: 'Not Found',
        message: `Route ${req.method} ${req.originalUrl} not found`
    });
}

export function errorHandler(err, _req, res, _next) {
    console.error('Error:', err.stack || err.message);

    const status = err.status || 500;
    res.status(status).json({
        status,
        error: status === 500 ? 'Internal Server Error' : err.message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
}

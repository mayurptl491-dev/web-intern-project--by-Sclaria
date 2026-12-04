export function notFound(req, res) {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Resource not found.' } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let { status = 500, code = 'SERVER_ERROR', message } = err;

  if (err.type === 'entity.parse.failed') [code, message] = ['INVALID_JSON', 'The request body is not valid JSON.'];
  else if (err.type === 'entity.too.large') [code, message] = ['PAYLOAD_TOO_LARGE', 'The request body is too large.'];
  else if (status === 500) {
    console.error(err);
    [code, message] = ['SERVER_ERROR', 'Something went wrong on the server.'];
  }

  res.status(status).json({ success: false, error: { code, message } });
}

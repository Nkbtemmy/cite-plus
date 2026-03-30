/**
 * Standardized API Response and Error Handling
 */

export class APIResponse {
  static success(data, message = 'Success', statusCode = 200) {
    return {
      status: statusCode,
      message,
      data,
      error: null,
      timestamp: new Date().toISOString()
    };
  }

  static error(message, statusCode = 500, details = null) {
    return {
      status: statusCode,
      message,
      data: null,
      error: {
        message,
        details,
        timestamp: new Date().toISOString()
      }
    };
  }

  static paginated(data, page, limit, total, message = 'Success') {
    return {
      status: 200,
      message,
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      timestamp: new Date().toISOString()
    };
  }
}

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

export default APIResponse;

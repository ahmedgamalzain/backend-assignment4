// Turns thrown errors into readable JSON responses.
// Every route calls next(error) through asyncHandler, so the messages a client
// sees stay consistent instead of leaking a stack trace.

const MYSQL_ERRORS = {
  ER_DUP_ENTRY: [409, 'Duplicate value: a row with this value already exists.'],
  ER_NO_REFERENCED_ROW_2: [400, 'Foreign key check failed: the row you are referencing does not exist.'],
  ER_ROW_IS_REFERENCED_2: [409, 'This row is still used by other rows, so it cannot be deleted.'],
  ER_BAD_NULL_ERROR: [400, 'A column that cannot be empty was left empty.'],
  ER_INVALID_USE_OF_NULL: [409, 'A NOT NULL constraint cannot be added while some rows still have an empty value.'],
  ER_DATA_TOO_LONG: [400, 'One of the values is too long for its column.'],
  ER_WRONG_VALUE_FOR_TYPE: [400, 'One of the values has the wrong type (check dates and numbers).'],
  ER_TRUNCATED_WRONG_VALUE: [400, 'One of the values has the wrong type (check dates and numbers).'],
  ER_DUP_FIELDNAME: [409, 'That column already exists.'],
  ER_CANT_DROP_FIELD_OR_KEY: [409, 'That column does not exist, so it cannot be dropped.'],
  ER_NO_SUCH_TABLE: [500, 'A table the query needs does not exist. Restart the server so it can create the tables.'],
};

const PRIVILEGE_ERRORS = [
  'ER_DBACCESS_DENIED_ERROR',
  'ER_ACCESS_DENIED_ERROR',
  'ER_TABLEACCESS_DENIED_ERROR',
  'ER_SPECIFIC_ACCESS_DENIED_ERROR',
  'ER_COLUMNACCESS_DENIED_ERROR',
];

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.status && err.status < 500) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err.code && MYSQL_ERRORS[err.code]) {
    const [status, message] = MYSQL_ERRORS[err.code];
    return res.status(status).json({ error: message, code: err.code, sqlMessage: err.sqlMessage });
  }

  if (err.code && PRIVILEGE_ERRORS.includes(err.code)) {
    return res.status(403).json({
      error: 'MySQL refused this statement because the database user has no privilege for it.',
      code: err.code,
      sqlMessage: err.sqlMessage,
    });
  }

  console.error(err);
  return res.status(500).json({
    error: 'Internal server error.',
    code: err.code || null,
    sqlMessage: err.sqlMessage || err.message,
  });
}

module.exports = errorHandler;

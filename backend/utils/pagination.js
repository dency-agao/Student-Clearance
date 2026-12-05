/**
 * Parse pagination query parameters from an Express request.
 *
 * @param {object} query - req.query
 * @param {number} [defaultLimit=20]
 * @returns {{ page, limit, offset }}
 */
export const parsePagination = (query, defaultLimit = 20) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || defaultLimit));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

/**
 * Build a standard pagination metadata object for API responses.
 *
 * @param {number} total   - Total record count
 * @param {number} page    - Current page
 * @param {number} limit   - Items per page
 * @returns {object}
 */
export const buildPaginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

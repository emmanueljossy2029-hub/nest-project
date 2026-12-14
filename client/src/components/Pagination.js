function Pagination({ page, limit, total, totalPages, onPageChange, onLimitChange }) {
  if (total === 0) {
    return null;
  }

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const buildPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    if (start > 2) {
      pages.push('ellipsis-start');
    }
    for (let current = start; current <= end; current += 1) {
      pages.push(current);
    }
    if (end < totalPages - 1) {
      pages.push('ellipsis-end');
    }
    pages.push(totalPages);
    return pages;
  };

  const pageNumbers = buildPageNumbers();

  return (
    <div className="pagination-bar">
      <div className="pagination-info">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of <strong>{total}</strong>{' '}
        {total === 1 ? 'student' : 'students'}
      </div>

      <div className="pagination-controls">
        <label htmlFor="page-limit-select" className="sr-only">
          Students per page
        </label>
        <select
          id="page-limit-select"
          className="select-input"
          style={{ width: 'auto', padding: '6px 10px', fontSize: '0.86rem' }}
          value={limit}
          onChange={(event) => onLimitChange(Number(event.target.value))}
          aria-label="Rows per page"
        >
          <option value={10}>10 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          Prev
        </button>

        {pageNumbers.map((item) =>
          typeof item === 'string' ? (
            <span key={item} style={{ padding: '0 4px', color: 'var(--text-muted)' }}>
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`page-btn ${item === page ? 'active' : ''}`}
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Pagination;

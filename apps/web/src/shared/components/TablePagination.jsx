import { Pagination } from '@heroui/react';
import { PAGE_SIZE } from '../pagination.js';

export function TablePagination({ page, total, loading, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(page * PAGE_SIZE, total);
  return (
    <Pagination className="table-pagination" aria-label="Table pages">
      <Pagination.Summary>Showing {first}–{last} of {total} instruments</Pagination.Summary>
      <Pagination.Content>
        <Pagination.Item><Pagination.Previous aria-label="Previous" isDisabled={loading || page <= 1} onPress={() => onChange(page - 1)}><Pagination.PreviousIcon /></Pagination.Previous></Pagination.Item>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
          <Pagination.Item className="pagination-number" key={number}><Pagination.Link aria-label={`Page ${number}`} isActive={number === page} isDisabled={loading} onPress={() => onChange(number)}>{number}</Pagination.Link></Pagination.Item>
        ))}
        <Pagination.Item className="pagination-mobile-summary"><span>Page {page} of {totalPages}</span></Pagination.Item>
        <Pagination.Item><Pagination.Next aria-label="Next" isDisabled={loading || page >= totalPages} onPress={() => onChange(page + 1)}><Pagination.NextIcon /></Pagination.Next></Pagination.Item>
      </Pagination.Content>
    </Pagination>
  );
}

import { EVENT_CATEGORIES } from '../domain/eventTypes'
import type { BookingStatus } from '../domain/eventTypes'
import type {
  CategoryFilter,
  EventFilters as Filters,
  StatusFilter,
} from '../hooks/useEventFilters'

interface EventFiltersProps {
  filters: Filters
  totalCount: number
  visibleCount: number
  onSearch: (search: string) => void
  onCategory: (category: CategoryFilter) => void
  onStatus: (status: StatusFilter) => void
  onOnlyBookable: (onlyBookable: boolean) => void
  onReset: () => void
}

const STATUSES: BookingStatus[] = ['open', 'closed', 'full']

export function EventFilters({
  filters,
  totalCount,
  visibleCount,
  onSearch,
  onCategory,
  onStatus,
  onOnlyBookable,
  onReset,
}: EventFiltersProps) {
  return (
    <section className="filters" aria-label="Event filters">
      <div className="filters__row">
        <label className="field" htmlFor="filter-search">
          <span>Search</span>
          <input
            id="filter-search"
            type="search"
            placeholder="Search by title or description"
            value={filters.search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>

        <label className="field" htmlFor="filter-category">
          <span>Category</span>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(event) => onCategory(event.target.value as CategoryFilter)}
          >
            <option value="all">All categories</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="field" htmlFor="filter-status">
          <span>Status</span>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(event) => onStatus(event.target.value as StatusFilter)}
          >
            <option value="all">Any status</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="filters__row">
        <label className="field field--inline" htmlFor="filter-bookable">
          <input
            id="filter-bookable"
            type="checkbox"
            checked={filters.onlyBookable}
            onChange={(event) => onOnlyBookable(event.target.checked)}
          />
          <span>Only bookable now</span>
        </label>

        <p className="filters__count" role="status">
          Showing {visibleCount} of {totalCount} events
        </p>

        <button type="button" className="link-button" onClick={onReset}>
          Reset filters
        </button>
      </div>
    </section>
  )
}

import { ArrowUpDownIcon, FilterIcon } from './Icons';

interface TaskFiltersProps {
  status: string;
  priority: string;
  sortBy: string;
  order: string;
  onFilterChange: (
    key: 'status' | 'priority' | 'sortBy' | 'order',
    value: string
  ) => void;
}

export function TaskFilters({
  status,
  priority,
  sortBy,
  order,
  onFilterChange,
}: TaskFiltersProps) {
  return (
    <section className="toolbar" aria-label="Task filters and sorting">
      <div className="filter-group">
        <span className="filter-field">
          <FilterIcon />
          <span>Filter:</span>
        </span>

        <select
          className="select-input"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => onFilterChange('status', e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>

        <select
          className="select-input"
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => onFilterChange('priority', e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="filter-group">
        <span className="filter-field">
          <ArrowUpDownIcon />
          <span>Sort:</span>
        </span>

        <select
          className="select-input"
          aria-label="Sort by field"
          value={sortBy}
          onChange={(e) => onFilterChange('sortBy', e.target.value)}
        >
          <option value="createdAt">Created Date</option>
          <option value="dueDate">Due Date</option>
          <option value="updatedAt">Updated Date</option>
          <option value="title">Title</option>
          <option value="priority">Priority</option>
        </select>

        <select
          className="select-input"
          aria-label="Sort order"
          value={order}
          onChange={(e) => onFilterChange('order', e.target.value)}
        >
          <option value="DESC">Descending</option>
          <option value="ASC">Ascending</option>
        </select>
      </div>
    </section>
  );
}

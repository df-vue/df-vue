/**
 * Types for data provider interface
 */

// Query parameters for list operations
export interface ListQuery {
  page?: number;
  pageSize?: number;
  sort?: { key: string; dir: 'asc' | 'desc' }[];
  filters?: Record<string, any>;
}

// Result of list operations
export interface ListResult<T> {
  data: T[];
  total: number;
}

// Batch action definition
export interface BatchAction<T = any> {
  type: 'create' | 'update' | 'delete';
  id?: string | number;
  data?: Partial<T>;
}

/**
 * DataProvider interface for CRUD operations
 * Implementations should connect to actual data sources (API, localStorage, etc.)
 */
export interface DataProvider<T = any> {
  /**
   * Fetch a list of records with pagination, sorting and filtering
   */
  list(query: ListQuery): Promise<ListResult<T>>;
  
  /**
   * Create a new record
   */
  create(record: Partial<T>): Promise<T>;
  
  /**
   * Update an existing record
   */
  update(id: string | number, record: Partial<T>): Promise<T>;
  
  /**
   * Delete a record
   */
  delete(id: string | number): Promise<void>;
  
  /**
   * Execute batch operations
   */
  batch(actions: BatchAction<T>[]): Promise<void>;
  
  /**
   * Optional method to get a single record by ID
   */
  getById?(id: string | number): Promise<T>;
}

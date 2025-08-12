<template>
  <div class="data-grid">
    <!-- Grid toolbar -->
    <div class="mb-4 flex flex-wrap justify-between items-center gap-2">
      <!-- Left side actions -->
      <div class="flex items-center space-x-2">
        <!-- Create button -->
        <button
          v-if="formSchema && canPerformAction('create')"
          @click="openCreateModal"
          class="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span class="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd" />
            </svg>
            Add New
          </span>
        </button>
        
        <!-- Batch actions dropdown -->
        <div v-if="selectedRows.size > 0" class="relative inline-block text-left">
          <div>
            <button
              @click="batchMenuOpen = !batchMenuOpen"
              type="button"
              class="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Batch Actions ({{ selectedRows.size }})
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 ml-1 inline-block" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
          
          <div
            v-if="batchMenuOpen"
            class="origin-top-left absolute left-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 focus:outline-none z-10"
          >
            <div class="py-1">
              <button
                v-if="canPerformAction('delete')"
                @click="confirmBatchDelete"
                class="text-red-600 group flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
              >
                Delete Selected
              </button>
              <button
                @click="exportSelectedToCsv"
                class="text-gray-700 group flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
              >
                Export Selected
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Right side actions -->
      <div class="flex items-center space-x-2">
        <!-- Column manager button -->
        <button
          @click="showColumnManager = !showColumnManager"
          class="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span class="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd" />
            </svg>
            Columns
          </span>
        </button>
        
        <!-- Export button -->
        <button
          @click="exportToCsv"
          class="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span class="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
            Export CSV
          </span>
        </button>
        
        <!-- Import button -->
        <label class="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer">
          <span class="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" transform="rotate(180 10 10)" />
            </svg>
            Import CSV
          </span>
          <input type="file" class="hidden" accept=".csv" @change="handleCsvImport" />
        </label>
      </div>
    </div>
    
    <!-- Column manager modal -->
    <div v-if="showColumnManager" class="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50">
      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <button 
          @click="showColumnManager = false" 
          class="absolute top-2 right-2 text-gray-400 hover:text-gray-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <ColumnManager 
          :columns="columns" 
          :storage-key="`df-vue:grid:${id}`"
          @update:columns="handleColumnUpdate"
        />
      </div>
    </div>
    
    <!-- Filters -->
    <div v-if="hasFilterableColumns" class="mb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      <div 
        v-for="column in visibleColumns.filter(col => col.filterable)" 
        :key="`filter-${column.key}`"
        class="flex items-center"
      >
        <label :for="`filter-${column.key}`" class="block text-sm font-medium text-gray-700 mr-2">
          {{ column.label }}:
        </label>
        <input
          :id="`filter-${column.key}`"
          v-model="filters[column.key]"
          type="text"
          class="flex-1 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
          @input="debouncedLoadData"
          :placeholder="`Filter ${column.label.toLowerCase()}`"
        />
      </div>
    </div>
    
    <!-- Table container with horizontal scroll -->
    <div class="overflow-x-auto border border-gray-200 rounded-md">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <!-- Select all checkbox -->
            <th class="sticky left-0 z-10 bg-gray-50 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10">
              <input
                type="checkbox"
                :checked="selectedRows.size > 0 && selectedRows.size === rows.length"
                :indeterminate="selectedRows.size > 0 && selectedRows.size < rows.length"
                @change="toggleSelectAll"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </th>
            
            <!-- Column headers -->
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              :class="[
                'px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider',
                column.sortable ? 'cursor-pointer select-none' : '',
                column.pinned === 'left' ? 'sticky left-10 z-10 bg-gray-50' : '',
                column.pinned === 'right' ? 'sticky right-0 z-10 bg-gray-50' : '',
                column.width ? '' : 'min-w-[150px]'
              ]"
              :style="column.width ? `width: ${column.width}px; min-width: ${column.width}px` : ''"
              @click="column.sortable ? toggleSort(column.key) : null"
            >
              <div class="flex items-center justify-between group">
                <span>{{ column.label }}</span>
                
                <!-- Sort indicator -->
                <span v-if="column.sortable" class="ml-1 flex-none">
                  <svg 
                    v-if="sort.key === column.key && sort.dir === 'asc'" 
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-4 w-4" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" />
                  </svg>
                  <svg 
                    v-else-if="sort.key === column.key && sort.dir === 'desc'" 
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-4 w-4" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                  </svg>
                  <svg 
                    v-else
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-4 w-4 opacity-0 group-hover:opacity-30" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                  </svg>
                </span>
                
                <!-- Resize handle -->
                <div 
                  class="absolute right-0 top-0 h-full w-2 cursor-col-resize opacity-0 group-hover:opacity-100"
                  @mousedown="startResize($event, column)"
                ></div>
              </div>
            </th>
            
            <!-- Actions column -->
            <th class="sticky right-0 z-10 bg-gray-50 px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        
        <tbody class="bg-white divide-y divide-gray-200">
          <!-- Loading state -->
          <tr v-if="loading">
            <td :colspan="visibleColumns.length + 2" class="px-3 py-4 text-center text-sm text-gray-500">
              Loading data...
            </td>
          </tr>
          
          <!-- Empty state -->
          <tr v-else-if="rows.length === 0">
            <td :colspan="visibleColumns.length + 2" class="px-3 py-4 text-center text-sm text-gray-500">
              No data available
            </td>
          </tr>
          
          <!-- Data rows -->
          <tr 
            v-for="row in rows" 
            :key="getRowId(row)"
            @click="handleRowClick(row)"
            class="hover:bg-gray-50 cursor-pointer"
          >
            <!-- Row selection checkbox -->
            <td class="sticky left-0 z-10 bg-white px-3 py-4 whitespace-nowrap w-10">
              <input
                type="checkbox"
                :checked="selectedRows.has(getRowId(row))"
                @click.stop="toggleRowSelection(row)"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </td>
            
            <!-- Row data cells -->
            <td
              v-for="column in visibleColumns"
              :key="`${getRowId(row)}-${column.key}`"
              :class="[
                'px-3 py-4 whitespace-nowrap text-sm text-gray-500',
                column.pinned === 'left' ? 'sticky left-10 z-10 bg-white' : '',
                column.pinned === 'right' ? 'sticky right-0 z-10 bg-white' : '',
              ]"
            >
              {{ row[column.key] }}
            </td>
            
            <!-- Row actions -->
            <td class="sticky right-0 z-10 bg-white px-3 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
              <div class="flex justify-end space-x-2" @click.stop>
                <!-- Edit button -->
                <button
                  v-if="formSchema && canPerformAction('update')"
                  @click="openEditModal(row)"
                  class="text-blue-600 hover:text-blue-900"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                </button>
                
                <!-- Delete button -->
                <button
                  v-if="canPerformAction('delete')"
                  @click="confirmDelete(row)"
                  class="text-red-600 hover:text-red-900"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Pagination -->
    <div class="mt-4 flex items-center justify-between">
      <div class="flex items-center">
        <span class="text-sm text-gray-700 mr-2">
          Rows per page:
        </span>
        <select
          v-model="pageSize"
          class="border-gray-300 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option v-for="size in pageSizeOptions" :key="size" :value="size">
            {{ size }}
          </option>
        </select>
        <span class="ml-4 text-sm text-gray-700">
          {{ startRow }}-{{ endRow }} of {{ total }}
        </span>
      </div>
      
      <div class="flex items-center space-x-2">
        <button
          @click="goToPage(page - 1)"
          :disabled="page <= 1"
          :class="[
            'px-2 py-1 border rounded-md text-sm',
            page <= 1 ? 'border-gray-200 text-gray-400 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          ]"
        >
          Previous
        </button>
        
        <div class="flex items-center">
          <input
            v-model.number="inputPage"
            @blur="handlePageInput"
            @keyup.enter="handlePageInput"
            type="number"
            min="1"
            :max="totalPages"
            class="w-12 border-gray-300 rounded-md text-sm text-center focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <span class="mx-1 text-gray-700">/</span>
          <span class="text-gray-700">{{ totalPages }}</span>
        </div>
        
        <button
          @click="goToPage(page + 1)"
          :disabled="page >= totalPages"
          :class="[
            'px-2 py-1 border rounded-md text-sm',
            page >= totalPages ? 'border-gray-200 text-gray-400 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          ]"
        >
          Next
        </button>
      </div>
    </div>
    
    <!-- Form modal for create/edit -->
    <div v-if="showFormModal" class="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50">
      <div class="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 p-6">
        <button 
          @click="showFormModal = false" 
          class="absolute top-4 right-4 text-gray-400 hover:text-gray-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          {{ isEditing ? 'Edit Record' : 'Create New Record' }}
        </h3>
        
        <DynamicForm
          v-if="formSchema"
          :schema="formSchema"
          v-model="formData"
          :roles="roles"
          :submit-text="isEditing ? 'Update' : 'Create'"
          @submit="submitForm"
        />
      </div>
    </div>
    
    <!-- Confirmation modal for delete -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50">
      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-2">Confirm Delete</h3>
        <p class="text-gray-500 mb-4">
          {{ batchDeleteMode ? `Are you sure you want to delete ${selectedRows.size} selected records?` : 'Are you sure you want to delete this record?' }}
          This action cannot be undone.
        </p>
        
        <div class="flex justify-end space-x-2">
          <button
            @click="showDeleteModal = false"
            class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            @click="confirmDeleteAction"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, defineProps, defineEmits } from 'vue';
import { DataProvider, ListQuery } from '../types/dataProvider';
import { FormSchema } from '../types/schema';
import { ResourcePermission } from '../types/permission';
import { hasPermission } from '../utils/permission';
import { exportToCsv as exportToCSV, importFromCsv } from '../utils/csv';
import { setJSON, getJSON } from '../utils/storage';
import DynamicForm from './DynamicForm.vue';
import ColumnManager from './ColumnManager.vue';

interface Column {
  key: string;
  label: string;
  width?: number;
  pinned?: 'left' | 'right';
  sortable?: boolean;
  filterable?: boolean;
  visible?: boolean;
  permission?: ResourcePermission;
}

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
  columns: {
    type: Array as () => Column[],
    required: true,
  },
  dataProvider: {
    type: Object as () => DataProvider<any>,
    required: true,
  },
  formSchema: {
    type: Object as () => FormSchema,
    default: null,
  },
  roles: {
    type: Array as () => string[],
    default: () => [],
  },
  pageSizeOptions: {
    type: Array as () => number[],
    default: () => [10, 20, 50, 100],
  },
});

const emit = defineEmits(['create', 'update', 'delete', 'batch', 'rowClick']);

// Internal state
const rows = ref<any[]>([]);
const total = ref(0);
const loading = ref(false);
const page = ref(1);
const inputPage = ref(1);
const pageSize = ref(props.pageSizeOptions[0] || 10);
const sort = ref<{ key: string; dir: 'asc' | 'desc' } | { key: null; dir: null }>({
  key: null,
  dir: null,
});
const filters = ref<Record<string, string>>({});
const selectedRows = ref<Set<string | number>>(new Set());
const batchMenuOpen = ref(false);
const resizingColumn = ref<Column | null>(null);
const startX = ref(0);
const startWidth = ref(0);

// Modal state
const showColumnManager = ref(false);
const showFormModal = ref(false);
const showDeleteModal = ref(false);
const isEditing = ref(false);
const formData = ref<Record<string, any>>({});
const currentRow = ref<any>(null);
const batchDeleteMode = ref(false);

// Computed properties
const visibleColumns = computed(() => {
  return props.columns.filter(col => {
    // Check column permission
    if (!hasPermission(col.permission, props.roles)) {
      return false;
    }
    
    // Check if column is visible
    return col.visible !== false;
  });
});

const hasFilterableColumns = computed(() => {
  return visibleColumns.value.some(col => col.filterable);
});

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(total.value / pageSize.value));
});

const startRow = computed(() => {
  return rows.value.length === 0 ? 0 : (page.value - 1) * pageSize.value + 1;
});

const endRow = computed(() => {
  return Math.min(page.value * pageSize.value, total.value);
});

// Methods
const loadData = async () => {
  if (!props.dataProvider) return;
  
  loading.value = true;
  
  try {
    // Prepare query
    const query: ListQuery = {
      page: page.value,
      pageSize: pageSize.value,
    };
    
    // Add sort if set
    if (sort.value.key) {
      query.sort = [{ key: sort.value.key, dir: sort.value.dir }];
    }
    
    // Add filters if any
    const activeFilters: Record<string, any> = {};
    let hasFilters = false;
    
    for (const [key, value] of Object.entries(filters.value)) {
      if (value && value.trim() !== '') {
        activeFilters[key] = value.trim();
        hasFilters = true;
      }
    }
    
    if (hasFilters) {
      query.filters = activeFilters;
    }
    
    // Fetch data
    const result = await props.dataProvider.list(query);
    rows.value = result.data;
    total.value = result.total;
    
    // Adjust page if out of bounds
    if (page.value > totalPages.value && totalPages.value > 0) {
      page.value = totalPages.value;
      inputPage.value = totalPages.value;
      await loadData();
    }
  } catch (error) {
    console.error('Error loading data:', error);
    rows.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

// Create a debounced version of loadData for filters
let debounceTimer: number | null = null;
const debouncedLoadData = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  
  debounceTimer = window.setTimeout(() => {
    loadData();
  }, 300);
};

// Toggle sort for a column
const toggleSort = (key: string) => {
  if (sort.value.key === key) {
    if (sort.value.dir === 'asc') {
      sort.value = { key, dir: 'desc' };
    } else {
      sort.value = { key: null, dir: null };
    }
  } else {
    sort.value = { key, dir: 'asc' };
  }
  
  loadData();
};

// Pagination methods
const goToPage = (newPage: number) => {
  if (newPage < 1 || newPage > totalPages.value) return;
  
  page.value = newPage;
  inputPage.value = newPage;
  loadData();
};

const handlePageInput = () => {
  if (inputPage.value < 1) inputPage.value = 1;
  if (inputPage.value > totalPages.value) inputPage.value = totalPages.value;
  
  page.value = inputPage.value;
  loadData();
};

// Row selection methods
const getRowId = (row: any): string | number => {
  return row.id || row._id || JSON.stringify(row);
};

const toggleRowSelection = (row: any) => {
  const id = getRowId(row);
  
  if (selectedRows.value.has(id)) {
    selectedRows.value.delete(id);
  } else {
    selectedRows.value.add(id);
  }
  
  batchMenuOpen.value = selectedRows.value.size > 0;
};

const toggleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement;
  
  if (target.checked) {
    // Select all rows
    rows.value.forEach(row => {
      selectedRows.value.add(getRowId(row));
    });
  } else {
    // Deselect all rows
    selectedRows.value.clear();
  }
  
  batchMenuOpen.value = selectedRows.value.size > 0;
};

// Column management
const handleColumnUpdate = (updatedColumns: Column[]) => {
  // We can't directly modify props.columns, but we can emit an event
  // that the parent component can use to update the columns
  // For now, we'll just use the updated columns for rendering
};

// Resize column
const startResize = (event: MouseEvent, column: Column) => {
  event.preventDefault();
  resizingColumn.value = column;
  startX.value = event.pageX;
  startWidth.value = column.width || 150;
  
  document.addEventListener('mousemove', handleResize);
  document.addEventListener('mouseup', stopResize);
};

const handleResize = (event: MouseEvent) => {
  if (!resizingColumn.value) return;
  
  const diff = event.pageX - startX.value;
  const newWidth = Math.max(50, startWidth.value + diff);
  
  // Find the column in props.columns and update its width
  const index = props.columns.findIndex(col => col.key === resizingColumn.value!.key);
  if (index !== -1) {
    // Create a new column object with updated width
    const updatedColumn = { ...props.columns[index], width: newWidth };
    
    // Create a new columns array with the updated column
    const updatedColumns = [...props.columns];
    updatedColumns[index] = updatedColumn;
    
    // We can't directly modify props.columns, but we can emit an event
    // that the parent component can use to update the columns
    // For now, just update the resizingColumn reference
    resizingColumn.value = updatedColumn;
  }
};

const stopResize = () => {
  document.removeEventListener('mousemove', handleResize);
  document.removeEventListener('mouseup', stopResize);
  resizingColumn.value = null;
};

// CSV export/import
const exportToCsv = () => {
  if (rows.value.length === 0) return;
  
  // Get visible columns for export
  const exportColumns = visibleColumns.value.map(col => col.key);
  
  // Filter data to only include visible columns
  const exportData = rows.value.map(row => {
    const exportRow: Record<string, any> = {};
    exportColumns.forEach(key => {
      exportRow[key] = row[key];
    });
    return exportRow;
  });
  
  // Export to CSV
  exportToCSV(`${props.id}-export.csv`, exportData);
};

const exportSelectedToCsv = () => {
  if (selectedRows.value.size === 0) return;
  
  // Get visible columns for export
  const exportColumns = visibleColumns.value.map(col => col.key);
  
  // Filter data to only include selected rows and visible columns
  const exportData = rows.value
    .filter(row => selectedRows.value.has(getRowId(row)))
    .map(row => {
      const exportRow: Record<string, any> = {};
      exportColumns.forEach(key => {
        exportRow[key] = row[key];
      });
      return exportRow;
    });
  
  // Export to CSV
  exportToCSV(`${props.id}-selected-export.csv`, exportData);
};

const handleCsvImport = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;
  
  try {
    const file = input.files[0];
    const importedData = await importFromCsv(file);
    
    if (importedData.length === 0) {
      console.warn('No data found in CSV file');
      return;
    }
    
    // Create batch actions for import
    const batchActions = importedData.map(record => ({
      type: 'create',
      data: record
    }));
    
    // Call dataProvider.batch
    if (props.dataProvider && props.dataProvider.batch) {
      await props.dataProvider.batch(batchActions);
      emit('batch', 'create', batchActions);
      
      // Reload data
      await loadData();
    }
  } catch (error) {
    console.error('Error importing CSV:', error);
  } finally {
    // Reset file input
    input.value = '';
  }
};

// Form modal methods
const openCreateModal = () => {
  isEditing.value = false;
  formData.value = {};
  currentRow.value = null;
  showFormModal.value = true;
};

const openEditModal = (row: any) => {
  isEditing.value = true;
  formData.value = { ...row };
  currentRow.value = row;
  showFormModal.value = true;
};

const submitForm = async (data: Record<string, any>) => {
  try {
    if (isEditing.value && currentRow.value) {
      // Update existing record
      const id = getRowId(currentRow.value);
      
      if (props.dataProvider && props.dataProvider.update) {
        await props.dataProvider.update(id, data);
        emit('update', { id, record: data });
      }
    } else {
      // Create new record
      if (props.dataProvider && props.dataProvider.create) {
        const newRecord = await props.dataProvider.create(data);
        emit('create', newRecord);
      }
    }
    
    // Close modal and reload data
    showFormModal.value = false;
    await loadData();
  } catch (error) {
    console.error('Error submitting form:', error);
  }
};

// Delete methods
const confirmDelete = (row: any) => {
  currentRow.value = row;
  batchDeleteMode.value = false;
  showDeleteModal.value = true;
};

const confirmBatchDelete = () => {
  batchDeleteMode.value = true;
  showDeleteModal.value = true;
  batchMenuOpen.value = false;
};

const confirmDeleteAction = async () => {
  try {
    if (batchDeleteMode.value) {
      // Batch delete
      if (props.dataProvider && props.dataProvider.batch) {
        const batchActions = Array.from(selectedRows.value).map(id => ({
          type: 'delete' as const,
          id
        }));
        
        await props.dataProvider.batch(batchActions);
        emit('batch', 'delete', Array.from(selectedRows.value));
        selectedRows.value.clear();
      }
    } else if (currentRow.value) {
      // Single delete
      const id = getRowId(currentRow.value);
      
      if (props.dataProvider && props.dataProvider.delete) {
        await props.dataProvider.delete(id);
        emit('delete', id);
      }
    }
    
    // Close modal and reload data
    showDeleteModal.value = false;
    await loadData();
  } catch (error) {
    console.error('Error deleting record(s):', error);
  }
};

// Permission check
const canPerformAction = (action: 'create' | 'update' | 'delete'): boolean => {
  if (!props.formSchema) return false;
  
  // Check form schema permission if available
  if (props.formSchema.permission) {
    return hasPermission(props.formSchema.permission, props.roles);
  }
  
  return true;
};

// Row click handler
const handleRowClick = (row: any) => {
  emit('rowClick', row);
};

// Watch for changes in pageSize
watch(pageSize, () => {
  page.value = 1;
  inputPage.value = 1;
  loadData();
});

// Initialize on mount
onMounted(() => {
  inputPage.value = page.value;
  loadData();
});
</script>

<style scoped>
/* Additional styles if needed */
.data-grid {
  position: relative;
}
</style>

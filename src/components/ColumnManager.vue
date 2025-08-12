<template>
  <div class="column-manager p-4 bg-white border rounded-md shadow-sm">
    <h3 class="text-lg font-medium text-gray-900 mb-3">Configure Columns</h3>
    
    <div class="space-y-2 max-h-80 overflow-y-auto">
      <div 
        v-for="(column, index) in internalColumns" 
        :key="column.key"
        class="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md"
      >
        <!-- Column visibility toggle -->
        <div class="flex items-center">
          <input
            :id="`col-${column.key}`"
            v-model="column.visible"
            type="checkbox"
            @change="updateColumns()"
            class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label :for="`col-${column.key}`" class="ml-2 text-sm text-gray-700">
            {{ column.label }}
          </label>
        </div>
        
        <!-- Reordering controls -->
        <div class="flex space-x-1">
          <button
            @click="moveColumn(index, -1)"
            :disabled="index === 0"
            :class="[
              'p-1 rounded-md',
              index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-100'
            ]"
            type="button"
            aria-label="Move up"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" />
            </svg>
          </button>
          <button
            @click="moveColumn(index, 1)"
            :disabled="index === internalColumns.length - 1"
            :class="[
              'p-1 rounded-md',
              index === internalColumns.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-100'
            ]"
            type="button"
            aria-label="Move down"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
    
    <!-- Action buttons -->
    <div class="mt-4 flex justify-between">
      <button
        @click="resetToDefault"
        type="button"
        class="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Reset to Default
      </button>
      <button
        @click="applyChanges"
        type="button"
        class="px-3 py-1.5 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Apply Changes
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, defineProps, defineEmits } from 'vue';
import { setJSON, getJSON } from '../utils/storage';

interface Column {
  key: string;
  label: string;
  visible?: boolean;
}

const props = defineProps<{
  columns: Column[];
  storageKey: string;
}>();

const emit = defineEmits<{
  (e: 'update:columns', columns: Column[]): void;
}>();

// Create a deep copy of columns to avoid mutating props directly
const internalColumns = ref<Column[]>([]);

// Initialize columns from props or localStorage
const initializeColumns = () => {
  // Try to get saved configuration from localStorage
  const savedColumns = getJSON<Column[]>(`${props.storageKey}-columns`, []);
  
  if (savedColumns.length > 0) {
    // If we have saved columns, use them but ensure all columns from props exist
    const columnMap = new Map(savedColumns.map(col => [col.key, col]));
    
    // Start with saved columns
    const result: Column[] = [...savedColumns];
    
    // Add any new columns from props that don't exist in saved configuration
    props.columns.forEach(propCol => {
      if (!columnMap.has(propCol.key)) {
        result.push({
          ...propCol,
          visible: propCol.visible !== undefined ? propCol.visible : true
        });
      }
    });
    
    internalColumns.value = result;
  } else {
    // No saved configuration, use props with default visibility
    internalColumns.value = props.columns.map(col => ({
      ...col,
      visible: col.visible !== undefined ? col.visible : true
    }));
  }
};

// Move a column up or down in the order
const moveColumn = (index: number, direction: -1 | 1) => {
  const newIndex = index + direction;
  
  // Check bounds
  if (newIndex < 0 || newIndex >= internalColumns.value.length) {
    return;
  }
  
  // Swap columns
  const columns = [...internalColumns.value];
  const temp = columns[index];
  columns[index] = columns[newIndex];
  columns[newIndex] = temp;
  
  internalColumns.value = columns;
  updateColumns();
};

// Update columns in localStorage and emit changes
const updateColumns = () => {
  setJSON(`${props.storageKey}-columns`, internalColumns.value);
  emit('update:columns', internalColumns.value);
};

// Reset columns to default order and visibility from props
const resetToDefault = () => {
  internalColumns.value = props.columns.map(col => ({
    ...col,
    visible: col.visible !== undefined ? col.visible : true
  }));
  updateColumns();
};

// Apply current changes (mainly for UX, changes are actually applied immediately)
const applyChanges = () => {
  updateColumns();
};

// Watch for external column changes
watch(() => props.columns, () => {
  // Only reinitialize if the column keys have changed
  const currentKeys = new Set(internalColumns.value.map(col => col.key));
  const newKeys = new Set(props.columns.map(col => col.key));
  
  if (props.columns.length !== internalColumns.value.length || 
      props.columns.some(col => !currentKeys.has(col.key)) ||
      internalColumns.value.some(col => !newKeys.has(col.key))) {
    initializeColumns();
  }
}, { deep: true });

// Initialize on mount
onMounted(() => {
  initializeColumns();
});
</script>

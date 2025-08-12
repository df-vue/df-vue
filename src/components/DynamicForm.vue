<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div v-for="field in visibleFields" :key="field.key" class="form-field">
      <!-- Field label -->
      <label :for="field.key" class="block text-sm font-medium text-gray-700 mb-1">
        {{ field.label }}
        <span v-if="isRequired(field)" class="text-red-500">*</span>
      </label>

      <!-- Text input -->
      <input
        v-if="field.type === 'text'"
        :id="field.key"
        v-model="internalModel[field.key]"
        type="text"
        :placeholder="field.placeholder"
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      />

      <!-- Number input -->
      <input
        v-else-if="field.type === 'number'"
        :id="field.key"
        v-model.number="internalModel[field.key]"
        type="number"
        :min="field.min"
        :max="field.max"
        :step="field.step"
        :placeholder="field.placeholder"
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      />

      <!-- Textarea -->
      <textarea
        v-else-if="field.type === 'textarea'"
        :id="field.key"
        v-model="internalModel[field.key]"
        :placeholder="field.placeholder"
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        rows="3"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      ></textarea>

      <!-- Select (single) -->
      <select
        v-else-if="field.type === 'select'"
        :id="field.key"
        v-model="internalModel[field.key]"
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      >
        <option value="" disabled>{{ field.placeholder || 'Select an option' }}</option>
        <option v-for="option in field.options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>

      <!-- Multiselect -->
      <select
        v-else-if="field.type === 'multiselect'"
        :id="field.key"
        v-model="internalModel[field.key]"
        multiple
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      >
        <option v-for="option in field.options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>

      <!-- Checkbox -->
      <div v-else-if="field.type === 'checkbox'" class="flex items-center">
        <input
          :id="field.key"
          v-model="internalModel[field.key]"
          type="checkbox"
          :disabled="isDisabled(field)"
          @blur="validateField(field)"
          class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label :for="field.key" class="ml-2 block text-sm text-gray-900">
          {{ field.placeholder || '' }}
        </label>
      </div>

      <!-- Radio group -->
      <div v-else-if="field.type === 'radio'" class="space-y-2">
        <div v-for="option in field.options" :key="option.value" class="flex items-center">
          <input
            :id="`${field.key}-${option.value}`"
            v-model="internalModel[field.key]"
            type="radio"
            :value="option.value"
            :disabled="isDisabled(field)"
            @blur="validateField(field)"
            class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
          />
          <label :for="`${field.key}-${option.value}`" class="ml-2 block text-sm text-gray-900">
            {{ option.label }}
          </label>
        </div>
      </div>

      <!-- Date input -->
      <input
        v-else-if="field.type === 'date'"
        :id="field.key"
        v-model="internalModel[field.key]"
        type="date"
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      />

      <!-- Datetime input -->
      <input
        v-else-if="field.type === 'datetime'"
        :id="field.key"
        v-model="internalModel[field.key]"
        type="datetime-local"
        :disabled="isDisabled(field)"
        @blur="validateField(field)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      />

      <!-- File input -->
      <input
        v-else-if="field.type === 'file'"
        :id="field.key"
        type="file"
        :accept="field.accept"
        :multiple="field.multiple"
        :disabled="isDisabled(field)"
        @change="handleFileChange($event, field.key)"
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{ 'border-red-500': errors[field.key] }"
      />

      <!-- Autocomplete -->
      <div v-else-if="field.type === 'autocomplete'" class="relative">
        <input
          :id="field.key"
          v-model="autocompleteInputs[field.key]"
          type="text"
          :placeholder="field.placeholder"
          :disabled="isDisabled(field)"
          @input="handleAutocompleteInput(field)"
          @blur="handleAutocompleteBlur(field)"
          class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{ 'border-red-500': errors[field.key] }"
        />
        <div
          v-if="autocompleteOptions[field.key]?.length && autocompleteOpen[field.key]"
          class="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base overflow-auto focus:outline-none sm:text-sm"
        >
          <div
            v-for="option in autocompleteOptions[field.key]"
            :key="option.value"
            @mousedown.prevent="selectAutocompleteOption(field.key, option)"
            class="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-gray-100"
          >
            {{ option.label }}
          </div>
        </div>
      </div>

      <!-- Error message -->
      <div v-if="errors[field.key]" class="mt-1 text-sm text-red-600">
        {{ errors[field.key] }}
      </div>
    </div>

    <!-- Form actions -->
    <div class="flex justify-end space-x-2">
      <button
        type="button"
        @click="resetForm"
        class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        :disabled="props.disabled"
      >
        Reset
      </button>
      <button
        type="submit"
        class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        :disabled="props.disabled"
      >
        {{ props.submitText }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, defineEmits, defineProps, defineExpose } from 'vue';
import { FormSchema, Field, Rule, PermissionSpec } from '../types/schema';
import { validateValue, validateForm } from '../utils/validation';
import { hasPermission } from '../utils/permission';

const props = defineProps({
  schema: {
    type: Object as () => FormSchema,
    required: true,
  },
  modelValue: {
    type: Object as () => Record<string, any>,
    required: true,
  },
  roles: {
    type: Array as () => string[],
    default: () => [],
  },
  submitText: {
    type: String,
    default: 'Submit',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue', 'submit']);

// Internal state
const internalModel = ref<Record<string, any>>({});
const errors = ref<Record<string, string | null>>({});
const autocompleteInputs = ref<Record<string, string>>({});
const autocompleteOptions = ref<Record<string, { label: string; value: any }[]>>({});
const autocompleteOpen = ref<Record<string, boolean>>({});

// Initialize model with defaults
const initializeModel = () => {
  const model: Record<string, any> = { ...props.modelValue };
  
  props.schema.fields.forEach(field => {
    // If field has a default value and is not set in modelValue
    if (field.default !== undefined && model[field.key] === undefined) {
      model[field.key] = field.default;
    }
    
    // Initialize autocomplete inputs if needed
    if (field.type === 'autocomplete' && model[field.key] !== undefined) {
      // We would ideally get the label from the selected value
      // This is simplified; in real app you'd need to fetch the label
      autocompleteInputs.value[field.key] = String(model[field.key]);
    }
  });
  
  internalModel.value = model;
};

// Compute visible fields based on visibleIf and permissions
const visibleFields = computed(() => {
  return props.schema.fields.filter(field => {
    // Check field permission
    if (!hasPermission(field.permission, props.roles)) {
      return false;
    }
    
    // Check visibility condition
    if (field.visibleIf !== undefined) {
      if (typeof field.visibleIf === 'boolean') {
        return field.visibleIf;
      } else {
        return field.visibleIf(internalModel.value);
      }
    }
    
    return true;
  });
});

// Check if field is required
const isRequired = (field: Field): boolean => {
  return field.rules?.some(rule => rule.type === 'required') ?? false;
};

// Check if field is disabled
const isDisabled = (field: Field): boolean => {
  return props.disabled || field.disabled || false;
};

// Validate a single field
const validateField = (field: Field) => {
  const value = internalModel.value[field.key];
  const error = validateValue(value, field.rules, internalModel.value);
  errors.value[field.key] = error;
  return error === null;
};

// Validate all visible fields
const validate = () => {
  let isValid = true;
  
  visibleFields.value.forEach(field => {
    if (!validateField(field)) {
      isValid = false;
    }
  });
  
  return isValid;
};

// Handle form submission
const handleSubmit = () => {
  if (validate()) {
    emit('submit', { ...internalModel.value });
  }
};

// Reset the form
const resetForm = () => {
  initializeModel();
  errors.value = {};
  emit('update:modelValue', { ...internalModel.value });
};

// Handle file input change
const handleFileChange = (event: Event, key: string) => {
  const input = event.target as HTMLInputElement;
  if (input.files) {
    internalModel.value[key] = input.multiple ? Array.from(input.files) : input.files[0];
    validateField(props.schema.fields.find(f => f.key === key)!);
    emit('update:modelValue', { ...internalModel.value });
  }
};

// Handle autocomplete input
const handleAutocompleteInput = async (field: Field) => {
  if (field.type !== 'autocomplete') return;
  
  const query = autocompleteInputs.value[field.key] || '';
  autocompleteOpen.value[field.key] = true;
  
  try {
    const options = await field.fetchOptions(query);
    autocompleteOptions.value[field.key] = options;
  } catch (error) {
    console.error('Error fetching autocomplete options:', error);
    autocompleteOptions.value[field.key] = [];
  }
};

// Handle autocomplete blur
const handleAutocompleteBlur = (field: Field) => {
  // Close dropdown with a small delay to allow selection
  setTimeout(() => {
    autocompleteOpen.value[field.key] = false;
    validateField(field);
  }, 200);
};

// Select autocomplete option
const selectAutocompleteOption = (key: string, option: { label: string; value: any }) => {
  internalModel.value[key] = option.value;
  autocompleteInputs.value[key] = option.label;
  autocompleteOpen.value[key] = false;
  emit('update:modelValue', { ...internalModel.value });
};

// Watch for external model changes
watch(() => props.modelValue, (newVal) => {
  // Only update if different to avoid loops
  if (JSON.stringify(newVal) !== JSON.stringify(internalModel.value)) {
    initializeModel();
  }
}, { deep: true });

// Watch internal model changes
watch(internalModel, (newVal) => {
  emit('update:modelValue', { ...newVal });
}, { deep: true });

// Initialize on mount
onMounted(() => {
  initializeModel();
});

// Expose methods
defineExpose({
  validate,
  resetForm,
});
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <!-- Header -->
    <header class="mb-8">
      <h1 class="text-3xl font-bold text-gray-800 mb-4">df-vue Demo</h1>
      <div class="flex flex-wrap gap-2 mb-4">
        <span class="font-medium text-gray-700">Switch Role:</span>
        <button 
          v-for="role in availableRoles" 
          :key="role"
          @click="setRole(role)"
          class="px-3 py-1 rounded-full text-sm"
          :class="roles.includes(role) ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'"
        >
          {{ role }}
        </button>
      </div>
      <div class="text-sm text-gray-600">
        Current roles: {{ roles.join(', ') || 'none' }}
      </div>
    </header>

    <!-- Main content -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Form Section -->
      <section class="bg-white p-6 rounded-lg shadow">
        <h2 class="text-xl font-semibold text-gray-800 mb-4">Dynamic Form</h2>
        <DynamicForm
          :schema="formSchema"
          v-model="formData"
          :roles="roles"
          @submit="handleFormSubmit"
        />
        
        <div v-if="lastSubmitted" class="mt-6 p-4 bg-gray-50 rounded-md">
          <h3 class="font-medium text-gray-700 mb-2">Last Submitted Data:</h3>
          <pre class="text-xs overflow-auto">{{ JSON.stringify(lastSubmitted, null, 2) }}</pre>
        </div>
      </section>
      
      <!-- Grid Section -->
      <section class="bg-white p-6 rounded-lg shadow">
        <h2 class="text-xl font-semibold text-gray-800 mb-4">Data Grid</h2>
        <DataGrid
          id="users-grid"
          :columns="columns"
          :data-provider="dataProvider"
          :form-schema="formSchema"
          :roles="roles"
          @row-click="handleRowClick"
        />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { 
  DynamicForm, 
  DataGrid, 
  FormSchema, 
  DataProvider, 
  ListQuery, 
  ListResult,
  BatchAction
} from 'df-vue';

// Available roles for demo
const availableRoles = ['admin', 'editor', 'viewer'];
const roles = ref<string[]>(['admin']);

// Set active role
const setRole = (role: string) => {
  if (roles.value.includes(role)) {
    roles.value = roles.value.filter(r => r !== role);
  } else {
    roles.value = [role];
  }
};

// Sample data for the grid
interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  role: string;
  active: boolean;
  department: string;
  hireDate: string;
  notes?: string;
}

// Mock data
const mockUsers: User[] = [
  {
    id: 1,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    age: 32,
    role: 'admin',
    active: true,
    department: 'Engineering',
    hireDate: '2020-01-15',
    notes: 'Senior developer'
  },
  {
    id: 2,
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    age: 28,
    role: 'editor',
    active: true,
    department: 'Marketing',
    hireDate: '2021-03-10'
  },
  {
    id: 3,
    firstName: 'Bob',
    lastName: 'Johnson',
    email: 'bob.johnson@example.com',
    age: 45,
    role: 'viewer',
    active: false,
    department: 'HR',
    hireDate: '2018-11-05',
    notes: 'Part-time'
  },
  {
    id: 4,
    firstName: 'Alice',
    lastName: 'Williams',
    email: 'alice.williams@example.com',
    age: 36,
    role: 'editor',
    active: true,
    department: 'Engineering',
    hireDate: '2019-07-22'
  },
  {
    id: 5,
    firstName: 'Charlie',
    lastName: 'Brown',
    email: 'charlie.brown@example.com',
    age: 41,
    role: 'admin',
    active: true,
    department: 'Finance',
    hireDate: '2017-05-18',
    notes: 'Team lead'
  }
];

// In-memory data store
const users = ref<User[]>([...mockUsers]);
let nextId = users.value.length + 1;

// Form data
const formData = ref<Partial<User>>({
  active: true,
  role: 'viewer'
});
const lastSubmitted = ref<any>(null);

// Form schema definition
const formSchema: FormSchema = {
  fields: [
    {
      key: 'firstName',
      label: 'First Name',
      type: 'text',
      placeholder: 'Enter first name',
      rules: [
        { type: 'required', message: 'First name is required' },
        { type: 'minLength', value: 2, message: 'First name must be at least 2 characters' }
      ]
    },
    {
      key: 'lastName',
      label: 'Last Name',
      type: 'text',
      placeholder: 'Enter last name',
      rules: [
        { type: 'required', message: 'Last name is required' },
        { type: 'minLength', value: 2, message: 'Last name must be at least 2 characters' }
      ]
    },
    {
      key: 'email',
      label: 'Email',
      type: 'text',
      placeholder: 'Enter email address',
      rules: [
        { type: 'required', message: 'Email is required' },
        { 
          type: 'pattern', 
          value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 
          message: 'Please enter a valid email address' 
        }
      ]
    },
    {
      key: 'age',
      label: 'Age',
      type: 'number',
      min: 18,
      max: 100,
      rules: [
        { type: 'required', message: 'Age is required' },
        { type: 'min', value: 18, message: 'Must be at least 18 years old' },
        { type: 'max', value: 100, message: 'Must be at most 100 years old' }
      ]
    },
    {
      key: 'role',
      label: 'Role',
      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Viewer', value: 'viewer' }
      ],
      rules: [{ type: 'required', message: 'Role is required' }],
      permission: ['admin'] // Only admin can change roles
    },
    {
      key: 'department',
      label: 'Department',
      type: 'select',
      options: [
        { label: 'Engineering', value: 'Engineering' },
        { label: 'Marketing', value: 'Marketing' },
        { label: 'Finance', value: 'Finance' },
        { label: 'HR', value: 'HR' },
        { label: 'Sales', value: 'Sales' }
      ],
      rules: [{ type: 'required', message: 'Department is required' }]
    },
    {
      key: 'active',
      label: 'Active',
      type: 'checkbox',
      default: true
    },
    {
      key: 'hireDate',
      label: 'Hire Date',
      type: 'date',
      rules: [{ type: 'required', message: 'Hire date is required' }]
    },
    {
      key: 'notes',
      label: 'Notes',
      type: 'textarea',
      placeholder: 'Additional information',
      visibleIf: (model) => model.role === 'admin' || model.role === 'editor'
    }
  ]
};

// Grid columns definition
const columns = [
  {
    key: 'id',
    label: 'ID',
    width: 70,
    pinned: 'left' as const,
    sortable: true
  },
  {
    key: 'firstName',
    label: 'First Name',
    sortable: true,
    filterable: true
  },
  {
    key: 'lastName',
    label: 'Last Name',
    sortable: true,
    filterable: true
  },
  {
    key: 'email',
    label: 'Email',
    sortable: true,
    filterable: true
  },
  {
    key: 'age',
    label: 'Age',
    width: 80,
    sortable: true
  },
  {
    key: 'role',
    label: 'Role',
    sortable: true,
    filterable: true
  },
  {
    key: 'department',
    label: 'Department',
    sortable: true,
    filterable: true
  },
  {
    key: 'active',
    label: 'Active',
    width: 100,
    sortable: true,
    // Custom renderer could be added here
  },
  {
    key: 'hireDate',
    label: 'Hire Date',
    sortable: true
  },
  {
    key: 'notes',
    label: 'Notes',
    permission: ['admin', 'editor'] // Only admin and editor can see notes
  }
];

// In-memory data provider implementation
const dataProvider: DataProvider<User> = {
  async list(query: ListQuery): Promise<ListResult<User>> {
    // Apply pagination
    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const startIndex = (page - 1) * pageSize;
    
    // Clone data to avoid mutations
    let filteredData = [...users.value];
    
    // Apply filters
    if (query.filters) {
      Object.entries(query.filters).forEach(([key, value]) => {
        filteredData = filteredData.filter(item => {
          const itemValue = String(item[key as keyof User] || '').toLowerCase();
          return itemValue.includes(String(value).toLowerCase());
        });
      });
    }
    
    // Apply sorting
    if (query.sort && query.sort.length > 0) {
      const { key, dir } = query.sort[0];
      filteredData.sort((a, b) => {
        const aValue = a[key as keyof User];
        const bValue = b[key as keyof User];
        
        if (aValue === bValue) return 0;
        
        const result = aValue < bValue ? -1 : 1;
        return dir === 'asc' ? result : -result;
      });
    }
    
    // Get total before pagination
    const total = filteredData.length;
    
    // Apply pagination
    const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      data: paginatedData,
      total
    };
  },
  
  async create(record: Partial<User>): Promise<User> {
    // Create new user with ID
    const newUser: User = {
      id: nextId++,
      firstName: '',
      lastName: '',
      email: '',
      age: 0,
      role: 'viewer',
      active: false,
      department: '',
      hireDate: '',
      ...record
    };
    
    // Add to users array
    users.value.push(newUser);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return newUser;
  },
  
  async update(id: string | number, record: Partial<User>): Promise<User> {
    // Find user by ID
    const index = users.value.findIndex(user => user.id === id);
    
    if (index === -1) {
      throw new Error(`User with ID ${id} not found`);
    }
    
    // Update user
    const updatedUser = {
      ...users.value[index],
      ...record
    };
    
    users.value[index] = updatedUser;
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return updatedUser;
  },
  
  async delete(id: string | number): Promise<void> {
    // Find user index
    const index = users.value.findIndex(user => user.id === id);
    
    if (index === -1) {
      throw new Error(`User with ID ${id} not found`);
    }
    
    // Remove user
    users.value.splice(index, 1);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
  },
  
  async batch(actions: BatchAction<User>[]): Promise<void> {
    // Process each action
    for (const action of actions) {
      switch (action.type) {
        case 'create':
          if (action.data) {
            await this.create(action.data);
          }
          break;
        
        case 'update':
          if (action.id !== undefined && action.data) {
            await this.update(action.id, action.data);
          }
          break;
        
        case 'delete':
          if (action.id !== undefined) {
            await this.delete(action.id);
          }
          break;
      }
    }
  },
  
  async getById(id: string | number): Promise<User> {
    // Find user by ID
    const user = users.value.find(user => user.id === id);
    
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return { ...user };
  }
};

// Event handlers
const handleFormSubmit = async (data: Partial<User>) => {
  lastSubmitted.value = data;
  
  try {
    await dataProvider.create(data);
    // Reset form after successful submission
    formData.value = {
      active: true,
      role: 'viewer'
    };
  } catch (error) {
    console.error('Error creating user:', error);
  }
};

const handleRowClick = (row: User) => {
  console.log('Row clicked:', row);
};

// Initialize
onMounted(() => {
  console.log('df-vue playground initialized');
});
</script>

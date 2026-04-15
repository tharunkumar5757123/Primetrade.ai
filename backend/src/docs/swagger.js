function createSwaggerSpec(port) {
  return {
    openapi: '3.0.0',
    info: {
      title: 'Primetrade Assignment API',
      version: '1.0.0',
      description: 'Scalable REST API with JWT authentication, RBAC, CRUD, validation, and API versioning.',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        RegisterInput: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Ava Singh' },
            email: { type: 'string', example: 'ava@example.com' },
            password: { type: 'string', example: 'StrongPass1' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', example: 'ava@example.com' },
            password: { type: 'string', example: 'StrongPass1' },
          },
        },
        TaskInput: {
          type: 'object',
          required: ['title', 'description'],
          properties: {
            title: { type: 'string', example: 'Review API logs' },
            description: { type: 'string', example: 'Inspect auth failures and summarize trends.' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
            priority: { type: 'string', enum: ['low', 'medium', 'high'] },
            dueDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/health': {
        get: {
          summary: 'Health check',
          security: [],
          responses: {
            200: {
              description: 'Service is healthy',
            },
          },
        },
      },
      '/api/v1/auth/register': {
        post: {
          summary: 'Register a new user',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterInput' },
              },
            },
          },
          responses: {
            201: { description: 'User registered successfully' },
            409: { description: 'User already exists' },
          },
        },
      },
      '/api/v1/auth/login': {
        post: {
          summary: 'Login and receive a JWT',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginInput' },
              },
            },
          },
          responses: {
            200: { description: 'Login successful' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/v1/auth/me': {
        get: {
          summary: 'Get current user profile',
          responses: {
            200: { description: 'Authenticated user details' },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/api/v1/tasks': {
        get: {
          summary: 'List tasks for the authenticated user or all tasks for admins',
          responses: {
            200: { description: 'Task list' },
          },
        },
        post: {
          summary: 'Create a task',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TaskInput' },
              },
            },
          },
          responses: {
            201: { description: 'Task created successfully' },
          },
        },
      },
      '/api/v1/tasks/{taskId}': {
        get: {
          summary: 'Get a single task',
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: { description: 'Task details' },
            404: { description: 'Task not found' },
          },
        },
        put: {
          summary: 'Update a task',
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TaskInput' },
              },
            },
          },
          responses: {
            200: { description: 'Task updated successfully' },
            404: { description: 'Task not found' },
          },
        },
        delete: {
          summary: 'Delete a task',
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: { description: 'Task deleted successfully' },
            404: { description: 'Task not found' },
          },
        },
      },
      '/api/v1/admin/users': {
        get: {
          summary: 'List users for admins only',
          responses: {
            200: { description: 'Users returned successfully' },
            403: { description: 'Forbidden' },
          },
        },
      },
    },
  };
}

module.exports = createSwaggerSpec;

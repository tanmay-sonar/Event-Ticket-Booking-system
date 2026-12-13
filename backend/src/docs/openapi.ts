export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'EventPulse — Event Ticket Booking System API',
    version: '1.0.0',
    description:
      'RESTful API for user authentication, event catalog management, multi-criteria search, atomic ticket bookings, cancellations, and admin analytics.',
  },
  servers: [{ url: 'http://localhost:4000', description: 'Local development server' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          fields: {
            type: 'object',
            additionalProperties: { type: 'string' },
          },
        },
        required: ['error'],
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['user', 'admin'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          adminCode: { type: 'string' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      Event: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          eventCode: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          venue: { type: 'string' },
          category: { type: 'string', enum: ['concert', 'conference', 'sports', 'theatre'] },
          dateTime: { type: 'string', format: 'date-time' },
          ticketPrice: { type: 'number', minimum: 0 },
          seatsAvailable: { type: 'integer', minimum: 0 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateEventInput: {
        type: 'object',
        required: ['eventCode', 'name', 'venue', 'category', 'dateTime', 'ticketPrice', 'seatsAvailable'],
        properties: {
          eventCode: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          venue: { type: 'string' },
          category: { type: 'string', enum: ['concert', 'conference', 'sports', 'theatre'] },
          dateTime: { type: 'string', format: 'date-time' },
          ticketPrice: { type: 'number', minimum: 0 },
          seatsAvailable: { type: 'integer', minimum: 0 },
        },
      },
      Booking: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          eventId: { type: 'string', format: 'uuid' },
          tickets: { type: 'integer', minimum: 1 },
          totalPrice: { type: 'number', minimum: 0 },
          bookedAt: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['confirmed', 'cancelled'] },
        },
      },
      AdminStats: {
        type: 'object',
        properties: {
          totalBookings: { type: 'integer' },
          totalRevenue: { type: 'number' },
          seatsSoldPerEvent: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                eventId: { type: 'string' },
                eventCode: { type: 'string' },
                eventName: { type: 'string' },
                seatsSold: { type: 'integer' },
                revenue: { type: 'number' },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        responses: {
          200: { description: 'Service is healthy' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } } },
        },
        responses: {
          201: { description: 'User registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
          400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Duplicate email', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate and receive JWT',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } },
        },
        responses: {
          200: { description: 'Login successful', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
          400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Invalid credentials', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/events': {
      get: {
        tags: ['Events'],
        summary: 'List upcoming events (paginated & sortable)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Paginated list of upcoming events' },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      post: {
        tags: ['Events'],
        summary: 'Create a new event (Admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateEventInput' } } },
        },
        responses: {
          201: { description: 'Event created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized' },
          403: { description: 'Admin role required' },
          409: { description: 'Duplicate event code' },
        },
      },
    },
    '/api/events/search': {
      get: {
        tags: ['Events'],
        summary: 'Search events by name, venue, category, date range, price range',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Paginated search results' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/events/{id}': {
      put: {
        tags: ['Events'],
        summary: 'Update event details (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Event updated', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          400: { description: 'Validation error' },
          401: { description: 'Unauthorized' },
          403: { description: 'Admin role required' },
          404: { description: 'Event not found' },
          409: { description: 'Duplicate event code' },
        },
      },
      delete: {
        tags: ['Events'],
        summary: 'Delete an event (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Event deleted' },
          401: { description: 'Unauthorized' },
          403: { description: 'Admin role required' },
          404: { description: 'Event not found' },
        },
      },
    },
    '/api/events/{id}/add-seats': {
      post: {
        tags: ['Events'],
        summary: 'Add seats to an event (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['seats'],
                properties: { seats: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Seats added', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          400: { description: 'Validation error' },
          401: { description: 'Unauthorized' },
          403: { description: 'Admin role required' },
          404: { description: 'Event not found' },
        },
      },
    },
    '/api/events/{id}/book': {
      post: {
        tags: ['Bookings'],
        summary: 'Book tickets for an upcoming event',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tickets'],
                properties: { tickets: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Booking confirmed', content: { 'application/json': { schema: { $ref: '#/components/schemas/Booking' } } } },
          400: { description: 'Invalid ticket count, past event, or insufficient seats' },
          401: { description: 'Unauthorized' },
          404: { description: 'Event not found' },
        },
      },
    },
    '/api/bookings/me': {
      get: {
        tags: ['Bookings'],
        summary: "Get logged-in user's bookings",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Paginated user bookings' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/bookings/{id}/cancel': {
      post: {
        tags: ['Bookings'],
        summary: 'Cancel a confirmed booking before the event starts (owner only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Booking cancelled', content: { 'application/json': { schema: { $ref: '#/components/schemas/Booking' } } } },
          400: { description: 'Event already started' },
          401: { description: 'Unauthorized' },
          403: { description: 'Not the booking owner' },
          404: { description: 'Booking not found' },
          409: { description: 'Booking already cancelled' },
        },
      },
    },
    '/api/admin/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get confirmed booking & revenue statistics (Admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Admin booking statistics', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminStats' } } } },
          401: { description: 'Unauthorized' },
          403: { description: 'Admin role required' },
        },
      },
    },
  },
};

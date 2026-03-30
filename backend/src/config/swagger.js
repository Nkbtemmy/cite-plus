import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'CitePlus Tourism API',
            version: '2.0.0',
            description: 'API for CitePlus - Rwanda Tourism Platform. Facilitates touristic activities including hiking, cultural site visits, event planning, and activity subscriptions.',
            contact: {
                name: 'IMAGE Rwanda',
                url: 'https://image.rw',
            },
            license: {
                name: 'ISC',
            },
        },
        servers: [
            { url: '/api', description: 'API Server' },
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
                SignupRequest: {
                    type: 'object',
                    required: ['first_name', 'last_name', 'user_name', 'email', 'password', 'confirm_password'],
                    properties: {
                        first_name: { type: 'string', example: 'Jean' },
                        last_name: { type: 'string', example: 'Uwimana' },
                        user_name: { type: 'string', example: 'juwimana' },
                        email: { type: 'string', example: 'jean@example.com' },
                        password: { type: 'string', example: 'securePass123' },
                        confirm_password: { type: 'string', example: 'securePass123' },
                        telephone: { type: 'string', example: '+250789123456' },
                        country: { type: 'string', example: 'Rwanda' },
                        city: { type: 'string', example: 'Kigali' },
                        gender: { type: 'string', enum: ['male', 'female', 'other'] },
                    },
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', example: 'jean@example.com' },
                        password: { type: 'string', example: 'securePass123' },
                    },
                },
                CreateItinerary: {
                    type: 'object',
                    required: ['title', 'description', 'max_people', 'start_date', 'end_date'],
                    properties: {
                        title: { type: 'string', example: 'Volcanoes National Park Trek' },
                        description: { type: 'string', example: 'A 3-day trek through Volcanoes National Park' },
                        max_people: { type: 'integer', example: 20 },
                        status: { type: 'string', enum: ['Public', 'Private', 'Draft'], default: 'Draft' },
                        start_date: { type: 'string', example: '2026-04-15' },
                        end_date: { type: 'string', example: '2026-04-18' },
                        difficulty: { type: 'string', enum: ['easy', 'moderate', 'hard', 'expert'] },
                        price: { type: 'number', example: 150000 },
                        currency: { type: 'string', default: 'RWF' },
                    },
                },
                CreateEvent: {
                    type: 'object',
                    required: ['site', 'day', 'activities'],
                    properties: {
                        site: { type: 'string', example: 'Kigali Genocide Memorial' },
                        day: { type: 'integer', example: 1 },
                        activities: { type: 'string', example: 'Guided tour and reflection' },
                        time: { type: 'string', example: '09:00 AM' },
                    },
                },
                CreateActivity: {
                    type: 'object',
                    required: ['title', 'description', 'type', 'location', 'date', 'max_participants'],
                    properties: {
                        title: { type: 'string', example: 'Mount Bisoke Hike' },
                        description: { type: 'string', example: 'A challenging hike to the summit of Mount Bisoke' },
                        type: { type: 'string', enum: ['hiking', 'cultural_visit', 'adventure', 'city_tour', 'wildlife', 'water_sport', 'camping', 'photography', 'culinary', 'other'] },
                        location: { type: 'string', example: 'Volcanoes National Park, Musanze' },
                        date: { type: 'string', example: '2026-05-01' },
                        max_participants: { type: 'integer', example: 30 },
                        price: { type: 'number', example: 75000 },
                        difficulty: { type: 'string', enum: ['easy', 'moderate', 'hard', 'expert'] },
                        requirements: { type: 'array', items: { type: 'string' }, example: ['Hiking boots', 'Rain jacket', 'Water bottle'] },
                        included: { type: 'array', items: { type: 'string' }, example: ['Guide', 'Lunch', 'Transport'] },
                    },
                },
            },
        },
        tags: [
            { name: 'Users', description: 'User authentication and profile management' },
            { name: 'Itineraries', description: 'Travel itinerary management' },
            { name: 'Events', description: 'Daily events within itineraries' },
            { name: 'Activities', description: 'Tourism activities (hiking, cultural visits, etc.)' },
        ],
    },
    apis: ['./src/controllers/*.js', './src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;

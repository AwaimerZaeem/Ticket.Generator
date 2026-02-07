const mongoose = require('mongoose');
const Service = require('./models/Service');
require('dotenv').config();

// Hospital Services Data
const hospitalServices = [
    // Consultations
    {
        name: 'General Physician',
        prefix: 'GP',
        description: 'General health checkup and consultation',
        category: 'Consultations',
        icon: '👨‍⚕️',
        estimatedServiceTime: 15,
        averageWaitTime: 20
    },
    {
        name: 'Specialist Consultation',
        prefix: 'SC',
        description: 'Consultation with medical specialists',
        category: 'Consultations',
        icon: '🩺',
        estimatedServiceTime: 25,
        averageWaitTime: 30
    },
    {
        name: 'Pediatrics',
        prefix: 'PD',
        description: 'Child healthcare and consultation',
        category: 'Consultations',
        icon: '👶',
        estimatedServiceTime: 20,
        averageWaitTime: 25
    },
    {
        name: 'Dermatology',
        prefix: 'DM',
        description: 'Skin, hair, and nail treatment',
        category: 'Consultations',
        icon: '💆',
        estimatedServiceTime: 20,
        averageWaitTime: 25
    },
    {
        name: 'Cardiology',
        prefix: 'CD',
        description: 'Heart and cardiovascular consultation',
        category: 'Consultations',
        icon: '❤️',
        estimatedServiceTime: 30,
        averageWaitTime: 35
    },

    // Diagnostics
    {
        name: 'X-Ray',
        prefix: 'XR',
        description: 'Radiography imaging service',
        category: 'Diagnostics',
        icon: '🦴',
        estimatedServiceTime: 10,
        averageWaitTime: 15
    },
    {
        name: 'Blood Test',
        prefix: 'BT',
        description: 'Blood sample collection and testing',
        category: 'Diagnostics',
        icon: '💉',
        estimatedServiceTime: 5,
        averageWaitTime: 10
    },
    {
        name: 'ECG',
        prefix: 'EC',
        description: 'Electrocardiogram test',
        category: 'Diagnostics',
        icon: '📈',
        estimatedServiceTime: 10,
        averageWaitTime: 12
    },
    {
        name: 'Ultrasound',
        prefix: 'US',
        description: 'Ultrasound imaging',
        category: 'Diagnostics',
        icon: '🔊',
        estimatedServiceTime: 15,
        averageWaitTime: 20
    },
    {
        name: 'MRI Scan',
        prefix: 'MRI',
        description: 'Magnetic Resonance Imaging',
        category: 'Diagnostics',
        icon: '🧲',
        estimatedServiceTime: 45,
        averageWaitTime: 60
    },

    // Pharmacy
    {
        name: 'Medicine Collection',
        prefix: 'MC',
        description: 'Collect prescribed medications',
        category: 'Pharmacy',
        icon: '💊',
        estimatedServiceTime: 5,
        averageWaitTime: 8
    },
    {
        name: 'Prescription Verification',
        prefix: 'PV',
        description: 'Verify and validate prescriptions',
        category: 'Pharmacy',
        icon: '📋',
        estimatedServiceTime: 8,
        averageWaitTime: 10
    },

    // Emergency
    {
        name: 'Emergency Care',
        prefix: 'ER',
        description: 'Urgent medical attention',
        category: 'Emergency',
        icon: '🚑',
        estimatedServiceTime: 30,
        averageWaitTime: 0
    },

    // Administration
    {
        name: 'Patient Registration',
        prefix: 'RG',
        description: 'New patient registration and OPD card',
        category: 'Administration',
        icon: '📝',
        estimatedServiceTime: 10,
        averageWaitTime: 15
    },
    {
        name: 'Billing & Payment',
        prefix: 'BP',
        description: 'Bill settlement and payment',
        category: 'Administration',
        icon: '💳',
        estimatedServiceTime: 5,
        averageWaitTime: 10
    },
    {
        name: 'Insurance Claims',
        prefix: 'IC',
        description: 'Insurance processing and claims',
        category: 'Administration',
        icon: '🏥',
        estimatedServiceTime: 15,
        averageWaitTime: 20
    },
    {
        name: 'Medical Records',
        prefix: 'MR',
        description: 'Access medical history and records',
        category: 'Administration',
        icon: '📂',
        estimatedServiceTime: 8,
        averageWaitTime: 12
    }
];

async function seedServices() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/smart_queue_db');
        console.log('✅ Connected to MongoDB');

        // Clear existing services (optional - comment out if you want to keep existing)
        // await Service.deleteMany({});
        // console.log('🗑️  Cleared existing services');

        // Insert all services
        const insertedServices = await Service.insertMany(hospitalServices);
        console.log(`✅ Successfully seeded ${insertedServices.length} hospital services!`);

        // Display summary
        const categories = [...new Set(hospitalServices.map(s => s.category))];
        console.log('\n📊 Services by Category:');
        categories.forEach(cat => {
            const count = hospitalServices.filter(s => s.category === cat).length;
            console.log(`   ${cat}: ${count} services`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding services:', error);
        process.exit(1);
    }
}

seedServices();

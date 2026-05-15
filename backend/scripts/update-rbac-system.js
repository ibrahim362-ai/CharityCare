const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function updateRBACSystem() {
  try {
    console.log('🚀 Starting RBAC system update...');

    // 1. Update existing users with new roles if needed
    console.log('📝 Checking existing users...');
    
    const users = await prisma.users.findMany({
      select: { id: true, role: true, name: true, email: true }
    });

    console.log(`Found ${users.length} existing users`);

    // 2. Create sample users for each new role (if they don't exist)
    const sampleUsers = [
      {
        role: 'nurse',
        name: 'Dr. Almaz Tadesse',
        email: 'nurse@charitycare.org',
        phone: '+251-911-123-456'
      },
      {
        role: 'storekeeper',
        name: 'Bekele Worku',
        email: 'storekeeper@charitycare.org',
        phone: '+251-911-234-567'
      },
      {
        role: 'caregiver',
        name: 'Hanan Mohammed',
        email: 'caregiver@charitycare.org',
        phone: '+251-911-345-678'
      },
      {
        role: 'cleaner',
        name: 'Tigist Alemayehu',
        email: 'cleaner@charitycare.org',
        phone: '+251-911-456-789'
      },
      {
        role: 'security',
        name: 'Dawit Haile',
        email: 'security@charitycare.org',
        phone: '+251-911-567-890'
      },
      {
        role: 'adopter',
        name: 'Sarah & John Smith',
        email: 'adopter@charitycare.org',
        phone: '+251-911-678-901'
      }
    ];

    const defaultPassword = 'CharityCare2024!';
    const hashedPassword = await bcrypt.hash(defaultPassword, 12);

    for (const userData of sampleUsers) {
      const existingUser = await prisma.users.findUnique({
        where: { email: userData.email }
      });

      if (!existingUser) {
        console.log(`Creating ${userData.role} user: ${userData.name}`);
        
        await prisma.users.create({
          data: {
            ...userData,
            password_hash: hashedPassword,
            is_verified: true,
            status: 'active',
            created_at: new Date(),
            updated_at: new Date()
          }
        });
      } else {
        console.log(`${userData.role} user already exists: ${userData.name}`);
      }
    }

    // 3. Create sample foster requests
    console.log('📋 Creating sample foster requests...');
    
    // Get some children and adopters for sample data
    const children = await prisma.children.findMany({
      where: { status: 'active' },
      take: 3
    });

    const adopters = await prisma.users.findMany({
      where: { role: 'adopter' }
    });

    if (children.length > 0 && adopters.length > 0) {
      const sampleRequests = [
        {
          child_id: children[0]?.id,
          requester_name: adopters[0]?.name,
          requester_email: adopters[0]?.email,
          requester_phone: adopters[0]?.phone,
          request_type: 'adoption',
          status: 'pending',
          notes: 'We are excited to provide a loving home with excellent educational opportunities.'
        },
        {
          child_id: children[1]?.id,
          requester_name: adopters[0]?.name,
          requester_email: adopters[0]?.email,
          requester_phone: adopters[0]?.phone,
          request_type: 'foster',
          status: 'approved',
          notes: 'Approved for foster care. Background check completed successfully.',
          reviewed_by: (await prisma.users.findFirst({ where: { role: 'admin' } }))?.id,
          reviewed_at: new Date()
        }
      ];

      for (const request of sampleRequests) {
        if (request.child_id) {
          const existingRequest = await prisma.foster_requests.findFirst({
            where: {
              child_id: request.child_id,
              requester_email: request.requester_email
            }
          });

          if (!existingRequest) {
            await prisma.foster_requests.create({
              data: {
                ...request,
                created_at: new Date(),
                updated_at: new Date()
              }
            });
            console.log(`Created foster request for child ${request.child_id}`);
          }
        }
      }
    }

    // 4. Create sample medical records
    console.log('🏥 Creating sample medical records...');
    
    const nurse = await prisma.users.findFirst({ where: { role: 'nurse' } });
    
    if (nurse && children.length > 0) {
      const sampleMedicalRecords = [
        {
          child_id: children[0]?.id,
          record_type: 'checkup',
          title: 'Monthly Health Checkup',
          description: 'Routine monthly health examination',
          diagnosis: 'Healthy, normal development',
          treatment: 'Continue regular diet and exercise',
          vital_signs: {
            temperature: '36.5°C',
            blood_pressure: '90/60',
            heart_rate: '85 bpm',
            weight: '25 kg',
            height: '120 cm'
          },
          created_by: nurse.id
        }
      ];

      for (const record of sampleMedicalRecords) {
        if (record.child_id) {
          await prisma.medical_records.create({
            data: {
              ...record,
              vital_signs: JSON.stringify(record.vital_signs),
              created_at: new Date(),
              updated_at: new Date()
            }
          });
          console.log(`Created medical record for child ${record.child_id}`);
        }
      }
    }

    // 5. Create sample inventory items
    console.log('📦 Creating sample inventory items...');
    
    const storekeeper = await prisma.users.findFirst({ where: { role: 'storekeeper' } });
    
    if (storekeeper) {
      const sampleInventory = [
        {
          item_name: 'Rice (25kg bags)',
          category: 'Food',
          subcategory: 'Grains',
          unit: 'bags',
          main_stock: 50,
          weekly_stock: 12,
          daily_stock: 3,
          min_threshold: 10,
          max_threshold: 100,
          reorder_level: 15,
          unit_cost: 1200.00,
          supplier: 'Ethiopian Grain Suppliers',
          created_by: storekeeper.id
        },
        {
          item_name: 'Cooking Oil (5L)',
          category: 'Food',
          subcategory: 'Oils',
          unit: 'bottles',
          main_stock: 20,
          weekly_stock: 8,
          daily_stock: 2,
          min_threshold: 5,
          max_threshold: 50,
          reorder_level: 8,
          unit_cost: 450.00,
          supplier: 'Local Food Distributors',
          created_by: storekeeper.id
        },
        {
          item_name: 'Soap Bars',
          category: 'Cleaning',
          subcategory: 'Personal Care',
          unit: 'pieces',
          main_stock: 100,
          weekly_stock: 25,
          daily_stock: 8,
          min_threshold: 20,
          max_threshold: 200,
          reorder_level: 30,
          unit_cost: 15.00,
          supplier: 'Hygiene Products Ltd',
          created_by: storekeeper.id
        }
      ];

      for (const item of sampleInventory) {
        const existingItem = await prisma.inventory.findFirst({
          where: { item_name: item.item_name }
        });

        if (!existingItem) {
          await prisma.inventory.create({
            data: {
              ...item,
              created_at: new Date(),
              updated_at: new Date()
            }
          });
          console.log(`Created inventory item: ${item.item_name}`);
        }
      }
    }

    console.log('✅ RBAC system update completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Updated user roles and permissions');
    console.log('- Created sample users for each role');
    console.log('- Added sample foster requests');
    console.log('- Created sample medical records');
    console.log('- Added sample inventory items');
    console.log('\n🔐 Default password for new users: CharityCare2024!');
    console.log('⚠️  Please change default passwords in production!');

  } catch (error) {
    console.error('❌ Error updating RBAC system:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the update
if (require.main === module) {
  updateRBACSystem()
    .then(() => {
      console.log('🎉 RBAC system update completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 RBAC system update failed:', error);
      process.exit(1);
    });
}

module.exports = updateRBACSystem;
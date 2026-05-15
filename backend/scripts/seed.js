const pool = require('../config/database');
const bcrypt = require('bcrypt');

const seedData = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    console.log('🌱 Seeding database...');

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 12);
    const adminResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role, status, is_verified)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['Admin User', 'admin@charitycare.org', adminPassword, 'admin', 'active', true]
    );

    if (adminResult.rows.length > 0) {
      console.log('✅ Admin user created: admin@charitycare.org / Admin@123');
    }

    // Create staff user
    const staffPassword = await bcrypt.hash('Staff@123', 12);
    const staffResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role, status, is_verified)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['Staff User', 'staff@charitycare.org', staffPassword, 'staff', 'active', true]
    );

    if (staffResult.rows.length > 0) {
      console.log('✅ Staff user created: staff@charitycare.org / Staff@123');
    }

    // Create donor user
    const donorPassword = await bcrypt.hash('Donor@123', 12);
    const donorResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role, status, is_verified)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['John Donor', 'donor@example.com', donorPassword, 'donor', 'active', true]
    );

    if (donorResult.rows.length > 0) {
      console.log('✅ Donor user created: donor@example.com / Donor@123');
    }

    // Create sample children
    const children = [
      {
        name: 'Sarah Johnson',
        dob: '2015-03-15',
        gender: 'female',
        health_status: 'Good health, regular checkups',
        education_status: 'Grade 3, excellent student',
        background_story: 'Sarah lost her parents in an accident and came to us 2 years ago.',
        special_needs: 'None'
      },
      {
        name: 'Michael Brown',
        dob: '2012-07-22',
        gender: 'male',
        health_status: 'Recovering from minor illness',
        education_status: 'Grade 6, loves mathematics',
        background_story: 'Michael was abandoned at birth and has been with us since.',
        special_needs: 'Requires glasses for reading'
      },
      {
        name: 'Emma Davis',
        dob: '2018-11-08',
        gender: 'female',
        health_status: 'Excellent health',
        education_status: 'Kindergarten, very active',
        background_story: 'Emma came to us as an infant from a struggling family.',
        special_needs: 'None'
      }
    ];

    for (const child of children) {
      await client.query(
        `INSERT INTO children (name, dob, gender, health_status, education_status, background_story, special_needs, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT DO NOTHING`,
        [
          child.name,
          child.dob,
          child.gender,
          child.health_status,
          child.education_status,
          child.background_story,
          child.special_needs,
          staffResult.rows[0]?.id || null
        ]
      );
    }

    console.log('✅ Sample children created');

    // Create sample content
    const content = [
      {
        type: 'news',
        title: 'CharityCare Opens New Facility',
        slug: 'charitycare-opens-new-facility',
        body: 'We are excited to announce the opening of our new facility that will house 50 more children...',
        excerpt: 'New facility to house 50 more children',
        published: true
      },
      {
        type: 'event',
        title: 'Annual Charity Gala 2026',
        slug: 'annual-charity-gala-2026',
        body: 'Join us for our annual charity gala on June 15th, 2026. All proceeds go directly to supporting our children...',
        excerpt: 'Join us for our annual charity gala',
        published: true
      },
      {
        type: 'blog',
        title: 'The Impact of Your Donations',
        slug: 'impact-of-your-donations',
        body: 'Every donation makes a real difference. Here are some stories of how your contributions have changed lives...',
        excerpt: 'Stories of how donations change lives',
        published: true
      }
    ];

    for (const item of content) {
      await client.query(
        `INSERT INTO content (type, title, slug, body, excerpt, published, published_at, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (slug) DO NOTHING`,
        [
          item.type,
          item.title,
          item.slug,
          item.body,
          item.excerpt,
          item.published,
          item.published ? new Date() : null,
          adminResult.rows[0]?.id || null
        ]
      );
    }

    console.log('✅ Sample content created');

    await client.query('COMMIT');
    console.log('✅ Database seeding completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run seeding
seedData()
  .then(() => {
    console.log('✅ Seeding completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  });

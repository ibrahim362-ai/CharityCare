const admin = require('firebase-admin');

// Initialize Firebase Admin
let firebaseInitialized = false;
try {
  if (process.env.FIREBASE_PROJECT_ID && 
      process.env.FIREBASE_CLIENT_EMAIL && 
      process.env.FIREBASE_PRIVATE_KEY &&
      process.env.FIREBASE_PROJECT_ID !== 'your_firebase_project_id') {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL
      })
    });
    firebaseInitialized = true;
    console.log('✅ Firebase Admin initialized');
  } else {
    console.log('⚠️  Firebase not configured - push notifications disabled');
  }
} catch (error) {
  console.log('⚠️  Firebase initialization skipped:', error.message);
  firebaseInitialized = false;
}

// Send push notification
exports.sendPushNotification = async (userId, title, body, data = {}) => {
  try {
    if (!firebaseInitialized) {
      console.log('⚠️ Push notification service not configured. Notification for user:', userId);
      return { success: true, message: 'Push service not configured' };
    }

    // In a real implementation, you would fetch the user's FCM token from database
    // For now, this is a placeholder
    const message = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        userId: userId.toString()
      },
      // topic: `user_${userId}` // Or use token: fcmToken
    };

    // Uncomment when you have FCM tokens stored
    // const response = await admin.messaging().send(message);
    // console.log('✅ Push notification sent:', response);
    
    console.log('📱 Push notification prepared for user:', userId);
    return { success: true };
  } catch (error) {
    console.error('❌ Push notification failed:', error);
    throw error;
  }
};

// Send push notification to multiple users
exports.sendBulkPushNotification = async (userIds, title, body, data = {}) => {
  try {
    const promises = userIds.map(userId => 
      this.sendPushNotification(userId, title, body, data)
    );
    
    const results = await Promise.allSettled(promises);
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    console.log(`✅ Push notifications: ${successful} successful, ${failed} failed`);
    return { successful, failed };
  } catch (error) {
    console.error('❌ Bulk push notification failed:', error);
    throw error;
  }
};

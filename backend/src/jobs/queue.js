const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');

let notificationQueue = null;
let notificationWorker = null;

function setupQueues() {
  try {
    const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });

    notificationQueue = new Queue('notifications', { connection });

    notificationWorker = new Worker('notifications', async (job) => {
      console.log(`📧 Processing job: ${job.name} (ID: ${job.id})`);

      switch (job.name) {
        case 'sos-alert':
          await handleSOSAlert(job.data);
          break;
        case 'sms-notification':
          await handleSMSNotification(job.data);
          break;
        case 'push-notification':
          await handlePushNotification(job.data);
          break;
        default:
          console.log(`  Unknown job type: ${job.name}`);
      }
    }, { connection });

    notificationWorker.on('completed', (job) => {
      console.log(`  ✔ Job ${job.id} completed`);
    });

    notificationWorker.on('failed', (job, err) => {
      console.error(`  ✖ Job ${job.id} failed:`, err.message);
    });

    console.log('📋 BullMQ notification queue ready');
    return notificationQueue;
  } catch (err) {
    console.warn('⚠ BullMQ not available (Redis required). Notifications disabled.');
    // Return a mock queue
    return {
      add: async (name, data) => {
        console.log(`[Mock Queue] Would process ${name}:`, JSON.stringify(data).slice(0, 100));
        return { id: 'mock' };
      },
    };
  }
}

// --- Job handlers ---

async function handleSOSAlert(data) {
  const { incidentId, userId, lat, lng, responders } = data;
  console.log(`  🚨 SOS Alert for incident #${incidentId}`);
  console.log(`    Location: ${lat}, ${lng}`);
  console.log(`    Notifying ${responders?.length || 0} responders`);
  // In production: send SMS via Twilio, push via Expo Notifications, etc.
}

async function handleSMSNotification(data) {
  console.log(`  📱 SMS to ${data.phone}: ${data.message}`);
  // In production: integrate Twilio or similar
}

async function handlePushNotification(data) {
  console.log(`  🔔 Push to user ${data.userId}: ${data.title}`);
  // In production: integrate Expo Push Notifications
}

module.exports = { setupQueues };

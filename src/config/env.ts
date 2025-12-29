import * as dotenv from 'dotenv';

// import { defaultMaxListeners } from 'events';
// import { application } from 'express';

dotenv.config();

export default {
  application: {
    appName: process.env.APP_NAME || 'Levi',
    nodeEnv: process.env.NODE_ENV?.toLowerCase() || 'development',
    port: process.env.PORT || 3500,
    businessName: process.env.BUSINESS_NAME || 'Levi Finance',
    businessEmail: process.env.BUSINESS_EMAIL || '',
    baseUrl: process.env.APP_URL || 'http://localhost:3500',
    isProd: process.env.NODE_ENV?.toLowerCase() === 'production',
    isDev: process.env.NODE_ENV?.toLowerCase() === 'development',
    systemEmailSender: process.env.SYSTEM_EMAIL_SENDER || 'iyanuoluwawork@gmail.com',
    rabbitMqUrl: process.env.RABBITMQ_URL || 'amqp://localhost',
    bullUsername: process.env.BULL_USERNAME,
    bullPassword: process.env.BULL_PASSWORD,
    sentryDsn: process.env.SENTRY_DSN,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    requeueSecretKey: process.env.REQUEUE_SECRET_KEY || '',
    database: {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || process.env.DB_PORT || 3306,
      username: process.env.DB_USER || 'root',
      mongodb_uri: process.env.MONGODB_URI || '',
      showDBlogs: process.env.DB_SHOW_LOGS || 'true'
    },
    timezone: {
      last_login: process.env.TIMEZONE_LAST_LOGIN || '+01:00',
      database_timezone: process.env.DATABASE_TIMEZONE || '+01:00',
      application_timezone: process.env.REPORT_TIMEZONE || '+01:00'
    }
  },
  redis: {
    url: process.env.REDIS_URL || '',
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || '',
    maxRetriesPerRequest: null as any,
    enableReadyCheck: false
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'secret==',
    expiresIn: process.env.JWT_EXPIRES_IN || 30 * 120
  },
  integrations: {
    resend: {
      apiKey: process.env.RESEND_API_KEY || ''
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
      sandboxSecretKey: process.env.STRIPE_SANDBOX_SECRET_KEY || '',
      sandBoxWebhookSecret:
        process.env.STRIPE_SANDBOX_WEBHOOK_SECRET || 'whsec_048123e741578d328a3c6bf46d5b5d518825145d7ca23f6c9da6e3e127ca113f'
    },
    youverify: {
      baseUrl: process.env.YOUVERIFY_BASE_URL || 'https://api.youverify.co/v1',
      token: process.env.YOUVERIFY_TOKEN || ''
    },
    graph: {
      baseUrl: process.env.GRAPH_BASE_URL || 'https://api.useoval.com/',
      secretKey: process.env.GRAPH_SECRET_KEY || '==secret',
      sandboxSecretKey: process.env.GRAPH_API_KEY_TEST || '==sandboxSecret'
    },
    brails: {
      sandboxBaseUrl: process.env.BRAIL_SANDBOX_BASE_URL || 'https://sandboxapi.onbrails.com/api/v1/',
      baseUrl: process.env.BRAIL_BASE_URL || 'https://api.onbrails.com/api/v1/',
      secretKey: process.env.BRAIL_SECRET_KEY || '==secret',
      sandboxSecretKey: process.env.BRAIL_SANDBOX_SECRET_KEY || '==sandboxSecret',
      sandboxWebhookSecret: process.env.BRAIL_SANDBOX_WEBHOOK_SECRET || 'a8d312a30d01a08a214a',
      webhookSecret: process.env.BRAIL_WEBHOOK_SECRET || ''
    },
    bridge: {
      baseUrl: process.env.BRIDGE_BASE_URL || 'http://BRIDGE',
      secretKey: process.env.BRIDGE_SECRET_KEY || '==secret'
    },
    hifiBridge: {
      baseUrl: process.env.HIFI_BRIDGE_BASE_URL || 'http://HIFI-BRIDGE',
      baseUrlSandbox: process.env.HIFI_BRIDGE_SANDBOX_URL || 'http://HIFI-BRIDGE-SANDBOX',
      secretKey: process.env.HIFI_BRIDGE_SECRET_KEY || '==secret',
      sandboxSecretKey: process.env.HIFI_BRIDGE_SANDBOX_API_KEY || '==sandboxSecret'
    }
  },
  aws: {
    bucketName: process.env.AWS_BUCKET_NAME || '',
    region: process.env.AWS_REGION || 'nyc3.digitaloceanspaces.com',
    endpoint: process.env.AWS_ENDPOINT || 'https://nyc3.digitaloceanspaces.com',
    digitalOceanAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    digitalOceanSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    signedUrlExpiryInSeconds: Number(process.env.AWS_SIGNED_URL_EXPIRY_SECONDS) || 900
  },
  google: {
    private_key: process.env.GOOGLE_PRIVATE_KEY || 'google-private-key',
    client_email: process.env.GOOGLE_CLIENT_EMAIL || 'google-client-email',
    project_id: process.env.GOOGLE_PROJECT_ID || 'google-project-id',
    bucket_name: process.env.GOOGLE_BUCKET_NAME || 'levi-uploads'
  },
  gcs: {
    bucketName: process.env.GCS_BUCKET_NAME || 'levi-uploads',
    signedUrlExpiryInSeconds: Number(process.env.GCS_SIGNED_URL_EXPIRY_SECONDS) || 3600
  },
  cloudinary: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  },
  crypto: {
    credential_encryption_secret: process.env.CREDENTIAL_ENCRYPTION_SECRET || '-secret=='
  }
};

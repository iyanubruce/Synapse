import * as dotenv from 'dotenv';
import { mongo } from 'mongoose';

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
    systemEmailSender: process.env.SYSTEM_EMAIL_SENDER || 'iyanuoluwa@levifinance.co',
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
    testing: {
      database: {
        mongodb_uri: process.env.MONGODB_TEST_URI || ''
      }
    },
    timezone: {
      last_login: process.env.TIMEZONE_LAST_LOGIN || '+01:00',
      database_timezone: process.env.DATABASE_TIMEZONE || '+01:00',
      application_timezone: process.env.REPORT_TIMEZONE || '+01:00'
    }
  },
  masterBusinessID: process.env.MASTER_BUSINESS_ID || 'string',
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
      sandboxSecretKey: process.env.GRAPH_API_KEY_TEST || '==sandboxSecret',
      charges: {
        ngnPayoutCharge: Number(process.env.GRAPH_NGN_PAYOUT_CHARGE) || 50 // in Naira
      }
    },
    brails: {
      sandboxBaseUrl: process.env.BRAIL_SANDBOX_BASE_URL || 'https://sandboxapi.onbrails.com/api/v1/',
      baseUrl: process.env.BRAIL_BASE_URL || 'https://api.onbrails.com/api/v1/',
      secretKey: process.env.BRAIL_SECRET_KEY || '==secret',
      sandboxSecretKey: process.env.BRAIL_SANDBOX_SECRET_KEY || '==sandboxSecret',
      sandboxWebhookSecret: process.env.BRAIL_SANDBOX_WEBHOOK_SECRET || 'a8d312a30d01a08a214a',
      webhookSecret: process.env.BRAIL_WEBHOOK_SECRET || '',
      charges: {
        fiatPayout: {
          uganda: Number(process.env.BRAILS_FIAT_PAYOUT_UGX) || 1250, // UGX
          kenya: Number(process.env.BRAILS_FIAT_PAYOUT_KES) || 30, // KSH
          nigeria: {
            lessThan1M: Number(process.env.BRAILS_FIAT_PAYOUT_NGN_BELOW_1M) || 10, // NGN
            above1M: Number(process.env.BRAILS_FIAT_PAYOUT_NGN_ABOVE_1M) || 25 // NGN
          }
        },
        // USD Payout - Fiat Payout (in USD)
        usdFiatPayout: {
          // Free countries: Nigeria, Kenya, Ghana, Cameroon, Rwanda, Gabon, Benin, Togo,
          // Burkina Faso, Senegal, Mali, Malawi, Tanzania, Zambia, Côte d'Ivoire, Guinea-Bissau
          freeCountries: ['NG', 'KE', 'GH', 'CM', 'RW', 'GA', 'BJ', 'TG', 'BF', 'SN', 'ML', 'MW', 'TZ', 'ZM', 'CI', 'GW'],

          australia: {
            c2c: Number(process.env.BRAILS_USD_FIAT_AU_C2C) || 1.5,
            b2c: Number(process.env.BRAILS_USD_FIAT_AU_B2C) || 1.5,
            b2b: Number(process.env.BRAILS_USD_FIAT_AU_B2B) || 2.5
          },
          china: {
            bankAccount: Number(process.env.BRAILS_USD_FIAT_CN_BANK) || 6.0,
            wechatPay: Number(process.env.BRAILS_USD_FIAT_CN_WECHAT) || 4.25,
            aliPay: Number(process.env.BRAILS_USD_FIAT_CN_ALIPAY) || 4.25
          },
          hongKongCNY: {
            c2c: Number(process.env.BRAILS_USD_FIAT_HK_CNY_C2C) || 3.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_HK_CNY_B2C) || 3.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_HK_CNY_B2B) || 3.5
          },
          hongKongHKD: {
            c2c: Number(process.env.BRAILS_USD_FIAT_HK_HKD_C2C) || 3.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_HK_HKD_B2C) || 3.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_HK_HKD_B2B) || 3.5
          },
          southAfrica: {
            c2c: Number(process.env.BRAILS_USD_FIAT_ZA_C2C) || 2.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_ZA_B2C) || 7.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_ZA_B2B) || 7.0
          },
          southKorea: {
            c2c: Number(process.env.BRAILS_USD_FIAT_KR_C2C) || 2.5,
            b2c: Number(process.env.BRAILS_USD_FIAT_KR_B2C) || 2.5,
            b2b: Number(process.env.BRAILS_USD_FIAT_KR_B2B) || 3.0
          },
          ukGBP: {
            c2c: Number(process.env.BRAILS_USD_FIAT_UK_GBP_C2C) || 1.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_UK_GBP_B2C) || 1.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_UK_GBP_B2B) || 1.3
          },
          sepaEUR: {
            // UK, Andorra, Austria, Belgium, Bulgaria, Switzerland, Czech Republic, Germany, Denmark,
            // Spain, Estonia, Finland, France, Greece, Croatia, Hungary, Ireland, Iceland, Italy,
            // Liechtenstein, Lithuania, Luxembourg, Latvia, Monaco, Malta, Netherlands, Norway,
            // Poland, Portugal, Romania, San Marino, Slovakia, Slovenia, Sweden, Vatican City
            c2c: Number(process.env.BRAILS_USD_FIAT_SEPA_EUR_C2C) || 1.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_SEPA_EUR_B2C) || 1.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_SEPA_EUR_B2B) || 1.3
          },
          singapore: {
            c2c: Number(process.env.BRAILS_USD_FIAT_SG_C2C) || 2.0,
            c2b: Number(process.env.BRAILS_USD_FIAT_SG_C2B) || 2.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_SG_B2C) || 2.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_SG_B2B) || 2.0
          },
          india: {
            c2c: Number(process.env.BRAILS_USD_FIAT_IN_C2C) || 2.0,
            c2b: Number(process.env.BRAILS_USD_FIAT_IN_C2B) || 2.0,
            b2c: Number(process.env.BRAILS_USD_FIAT_IN_B2C) || 2.0,
            b2b: Number(process.env.BRAILS_USD_FIAT_IN_B2B) || 2.0
          },
          uae: {
            c2c: Number(process.env.BRAILS_USD_FIAT_AE_C2C) || 2.5,
            b2c: Number(process.env.BRAILS_USD_FIAT_AE_B2C) || 2.5,
            b2b: Number(process.env.BRAILS_USD_FIAT_AE_B2B) || 4.5,
            c2b: Number(process.env.BRAILS_USD_FIAT_AE_C2B) || 4.5
          },
          uganda: Number(process.env.BRAILS_USD_FIAT_UG) || 0.3
        },
        // USD Payout - USD Payout (percentage or fixed)
        usdPayout: {
          china: Number(process.env.BRAILS_USD_PAYOUT_CN) || 0.4, // 0.4%
          hongKong: Number(process.env.BRAILS_USD_PAYOUT_HK) || 0.3, // 0.3%
          unitedStates: Number(process.env.BRAILS_USD_PAYOUT_US) || 0.3, // 0.3%
          swift: {
            lessThan15k: Number(process.env.BRAILS_USD_PAYOUT_SWIFT_BELOW_15K) || 30, // $30
            above15k: Number(process.env.BRAILS_USD_PAYOUT_SWIFT_ABOVE_15K) || 0.2 // 0.2%
          }
        },
        // Virtual Card Fees (in USD)
        virtualCard: {
          creation: Number(process.env.BRAILS_VIRTUAL_CARD_CREATION) || 1,
          topUpBelow100: Number(process.env.BRAILS_VIRTUAL_CARD_TOPUP_BELOW_100) || 1, // $1 if < $100
          topUpAbove100: Number(process.env.BRAILS_VIRTUAL_CARD_TOPUP_ABOVE_100) || 1, // 1% if >= $100
          chargeback: Number(process.env.BRAILS_VIRTUAL_CARD_CHARGEBACK) || 60,
          crossBorderPercentage: Number(process.env.BRAILS_VIRTUAL_CARD_CROSS_BORDER_PCT) || 2.5, // 2.5%
          crossBorderFixed: Number(process.env.BRAILS_VIRTUAL_CARD_CROSS_BORDER_FIXED) || 0.5, // $0.5
          declineFee: Number(process.env.BRAILS_VIRTUAL_CARD_DECLINE) || 1
        }
      }
    },
    bridge: {
      baseUrl: process.env.BRIDGE_BASE_URL || 'http://BRIDGE',
      secretKey: process.env.BRIDGE_SECRET_KEY || '==secret'
    },
    hifiBridge: {
      baseUrl: process.env.HIFI_BRIDGE_BASE_URL || 'http://HIFI-BRIDGE',
      baseUrlSandbox: process.env.HIFI_BRIDGE_SANDBOX_URL || 'http://HIFI-BRIDGE-SANDBOX',
      secretKey: process.env.HIFI_BRIDGE_SECRET_KEY || '==secret',
      sandboxSecretKey: process.env.HIFI_BRIDGE_SANDBOX_API_KEY || '==sandboxSecret',
      sandboxWebhookSecret: process.env.HIFI_BRIDGE_SANDBOX_WEBHOOK_SECRET || '',
      webhookSecret: process.env.HIFI_BRIDGE_WEBHOOK_SECRET || '',
      charges: {
        usdPayoutCharge: Number(process.env.HIFI_BRIDGE_USD_PAYOUT_CHARGE) || 0.4,
        eurPayoutCharge: Number(process.env.HIFI_BRIDGE_EUR_PAYOUT_CHARGE) || 0.5, // in percent
        copPayoutCharge: Number(process.env.HIFI_BRIDGE_COP_PAYOUT_CHARGE) || 1.5, // in percent
        brlPayoutCharge: Number(process.env.HIFI_BRIDGE_BRL_PAYOUT_CHARGE) || 1.4, // in percent
        mxnPayoutCharge: Number(process.env.HIFI_BRIDGE_MXN_PAYOUT_CHARGE) || 1.0, // in percent
        arsPayoutCharge: Number(process.env.HIFI_BRIDGE_ARS_PAYOUT_CHARGE) || 1.5, // in percent
        bwpPayoutCharge: {
          bankTransfer: Number(process.env.HIFI_BRIDGE_BWP_PAYOUT_CHARGE_BANK_TRANSFER) || 150, // in cents
          mobileMoney: Number(process.env.HIFI_BRIDGE_BWP_PAYOUT_CHARGE_MOBILE_MONEY) || 1.5 // in percent
        },
        kesPayoutCharge: {
          bankTransfer: Number(process.env.HIFI_BRIDGE_KES_PAYOUT_CHARGE_BANK_TRANSFER) || 100, // in cents
          mobileMoney: Number(process.env.HIFI_BRIDGE_KES_PAYOUT_CHARGE_MOBILE_MONEY) || 1.75 // in percent
        },
        mwkPayoutCharge: Number(process.env.HIFI_BRIDGE_MWK_PAYOUT_CHARGE) || 150, // in cents
        ngnPayoutCharge: Number(process.env.HIFI_BRIDGE_NGN_PAYOUT_CHARGE) || 200, // in cents
        rwfPayoutCharge: Number(process.env.HIFI_BRIDGE_RWF_PAYOUT_CHARGE) || 400, // in cents
        zarPayoutCharge: Number(process.env.HIFI_BRIDGE_ZAR_PAYOUT_CHARGE) || 175, // in cents
        tzsPayoutCharge: {
          bankTransfer: Number(process.env.HIFI_BRIDGE_TZS_PAYOUT_CHARGE_BANK_TRANSFER) || 1.0,
          mobileMoney: Number(process.env.HIFI_BRIDGE_TZS_PAYOUT_CHARGE_MOBILE_MONEY) || 1.5 // in percent
        },
        zmwPayoutCharge: {
          bankTransfer: Number(process.env.HIFI_BRIDGE_ZMW_PAYOUT_CHARGE_BANK_TRANSFER) || 350, // in cents
          mobileMoney: Number(process.env.HIFI_BRIDGE_ZMW_PAYOUT_CHARGE_MOBILE_MONEY) || 1.7 // in percent
        },
        xofPayoutCharge: {
          other: Number(process.env.HIFI_BRIDGE_XOF_PAYOUT_CHARGE) || 2.6,
          maliAndSenegal: Number(process.env.HIFI_BRIDGE_XOF_PAYOUT_CHARGE_MALI_AND_SENEGAL) || 1.5
        }, // in percent
        xafPayoutCharge: Number(process.env.HIFI_BRIDGE_XAF_PAYOUT_CHARGE) || 1.7, // in percent
        cdfPayoutCharge: Number(process.env.HIFI_BRIDGE_CDF_PAYOUT_CHARGE) || 2.0,
        ugxPayoutCharge: Number(process.env.HIFI_BRIDGE_UGX_PAYOUT_CHARGE) || 1.4,
        virtualAccountsCreationFee: Number(process.env.HIFI_BRIDGE_VIRTUAL_ACCOUNTS_CREATION_FEE) || 100,
        virtualAccountsMaintenanceFee: Number(process.env.HIFI_BRIDGE_VIRTUAL_ACCOUNTS_MAINTENANCE_FEE) || 50,
        kybBusinessVerificationCharge: Number(process.env.HIFI_BRIDGE_KYB_BUSINESS_VERIFICATION_CHARGE) || 1000,
        kycVerificationCharge: Number(process.env.HIFI_BRIDGE_KYC_VERIFICATION_CHARGE) || 300,
        localRailFees: {
          ACH: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_ACH) || 100,
          Fedwire: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_FEDWIRE) || 2000,
          PIX: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_PIX) || 12,
          SPEI: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_SPEI) || 55,
          SPI: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_SPI) || 110,
          Transfers: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_TRANSFERS) || 55,
          SWIFT: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_SWIFT) || 2000,
          SEPA: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_SEPA) || 110,
          BankTransfer: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_BANK_TRANSFER) || 0,
          MobileMoney: Number(process.env.HIFI_BRIDGE_LOCAL_RAIL_FEES_MOBILE_MONEY) || 0
        }
      }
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
  },
  exchangeRatesApi: {
    apiKey: process.env.EXCHANGE_RATES_API_KEY || '',
    baseUrl: process.env.EXCHANGE_RATES_API_URL || 'https://api.exchangeratesapi.io/v1'
  },
  cron: {
    updateExchangeRate: process.env.CRON_UPDATE_EXCHANGE_RATE || '0 * * * *' // Every hour
  },
  queue: {
    adminToken: process.env.QUEUE_ADMIN_TOKEN || 'superSecretAdminToken'
  },
  charges: {
    payoutCharge: Number(process.env.PAYOUT_CHARGE) || 0, // in cents,
    virtualAccountCreationCharge: Number(process.env.VIRTUAL_ACCOUNT_CREATION_CHARGE) || 50,
    bankAccountCreationCharge: Number(process.env.BANK_ACCOUNT_CREATION_CHARGE) || 50,
    virtualCardCreationCharge: Number(process.env.VIRTUAL_CARD_CREATION_CHARGE) || 50
    // in cents
  }
};

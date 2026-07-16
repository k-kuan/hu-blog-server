import { registerAs } from '@nestjs/config';

export default registerAs('ssl', () => ({
  enabled: process.env.SSL_ENABLED === 'true',
  keyPath: process.env.SSL_KEY_PATH || '',
  certPath: process.env.SSL_CERT_PATH || '',
  caPath: process.env.SSL_CA_PATH || '',
}));

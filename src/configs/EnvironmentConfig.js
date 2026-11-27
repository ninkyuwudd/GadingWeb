const dev = {
  API_ENDPOINT_URL: 'https://api-gadingmurni.impach.tech',
};

const prod = {
  API_ENDPOINT_URL: 'https://api-gadingmurni.impach.tech',
};

const test = {
  API_ENDPOINT_URL: 'https://api-gadingmurni.impach.tech',
};

const getEnv = () => {
  // eslint-disable-next-line no-undef
  switch (process.env.NODE_ENV) {
    case 'development':
      return dev;
    case 'production':
      return prod;
    case 'test':
      return test;
    default:
      break;
  }
};

export const env = getEnv();

import { createServer } from 'miragejs';
import { API_BASE_URL } from 'configs/AppConfig';

import { authFakeApi } from './fakeApi';
import { signInUserData } from './data/authData';

export default function mockServer({ environment = 'test' }) {
  return createServer({
    environment,
    seeds(server) {
      server.db.loadData({
        signInUserData,
      });
    },
    routes() {
      this.urlPrefix = '';
      this.namespace = '';
      this.passthrough((request) => {
        const isExternal = request.url.startsWith('http');
        return isExternal;
      });
      this.passthrough();

      authFakeApi(this, API_BASE_URL);
    },
  });
}

import { Response } from 'miragejs';
import isEmpty from 'lodash/isEmpty';
import uniqueId from 'lodash/uniqueId';

export default function authFakeApi(server, apiPrefix) {
  server.post(`${apiPrefix}/auth/login`, (schema, { requestBody }) => {
    const { email, password } = JSON.parse(requestBody);
    const user = schema.db.signInUserData.findBy({ email, password });
    if (user) {
      return {
        data: {
          token: 'wVYrxaeNa9OxdnULvde1Au5m5w63',
        },
      };
    }
    return new Response(
      401,
      { some: 'header' },
      { message: `email: user1@themenate.net | password: 2005ipo` }
    );
  });

  server.post(`${apiPrefix}/auth/loginInOAuth`, () => {
    return {
      data: {
        token: 'wVYrxaeNa9OxdnULvde1Au5m5w63',
      },
    };
  });

  server.post(`${apiPrefix}/logout`, () => {
    return true;
  });

  server.post(`${apiPrefix}/register`, (schema, { requestBody }) => {
    const { email, userName, password } = JSON.parse(requestBody);
    const emailUsed = schema.db.signInUserData.findBy({ email });
    const newUser = {
      email,
      userName,
    };

    if (!isEmpty(emailUsed)) {
      const errors = [{ message: '', domain: 'global', reason: 'invalid' }];
      return new Response(
        400,
        { some: 'header' },
        { errors, message: 'User already used' }
      );
    }

    schema.db.signInUserData.insert({
      ...newUser,
      ...{ id: uniqueId('user_'), password, accountUserName: userName },
    });
    return {
      data: {
        token: 'wVYrxaeNa9OxdnULvde1Au5m5w63',
      },
    };
  });
}

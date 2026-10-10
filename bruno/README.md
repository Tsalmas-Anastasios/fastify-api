# Bruno API collection

In Bruno, choose **Open Collection** and select `bruno/Fastify API`. The collection uses the same OpenCollection YAML format as the reference API.

1. Start the API using the repository's setup instructions.
2. Select the **Local** environment. Its `baseUrl` is `http://localhost:8080`; change it if your server uses another address. Use an address without a trailing slash. These routes have no `/api` prefix.
3. Set `emailOrUsername` and the **password** secret in Bruno's environment editor for an existing account. The password is marked secret, so Bruno stores its value locally rather than exporting it in the collection. Account provisioning uses `createAccountUseCase`; there is no public registration endpoint.
4. Keep Bruno's cookie jar enabled. Run the collection sequentially, or send **Login**, **Get current session**, **Get current account**, **Logout**, and **Verify logged out** in that order.

The **Deployment** environment has an empty `baseUrl` for your deployed API's address and separate credentials. Production requires HTTPS for its session cookie. Environment names do not change the API's `NODE_ENV` setting.

The collection includes health and OpenAPI checks, explicit CSRF token retrieval, login, current session/account, logout, and a check that the session returns HTTP 401 after logout. Each request has response assertions.

Before a POST, PUT, PATCH, or DELETE request to this API, the collection script fetches `/csrf-token`, shares the session cookie through Bruno's cookie jar, and attaches `x-csrf-token`. This also works when sending login or logout individually. It fetches a fresh token after login rotates the session. Login builds its JSON body at runtime so special characters in passwords are serialized correctly.

`csrfToken`, `accountId`, and `sessionId` are runtime variables, populated by responses and cleared as appropriate on login/logout. Cookies remain in the cookie jar; the scripts do not write tokens or session identifiers to environment files.

Login and CSRF generation each allow ten requests per IP per minute. A failed CSRF fetch stops the modifying request and reports the HTTP status. If you receive HTTP 429, wait for the server's `Retry-After` interval before retrying.

With the [Bruno CLI](https://docs.usebruno.com/bru-cli/run/options) installed, you can run the collection from its directory:

```bash
cd 'bruno/Fastify API'
bru run -r --env Local --env-var emailOrUsername="$BRUNO_EMAIL_OR_USERNAME" --env-var password="$BRUNO_PASSWORD"
```

Supply these shell variables through your local secret setup or CI secrets. CLI runs need their own credentials; they do not use desktop secrets. Run requests sequentially and leave cookies enabled.

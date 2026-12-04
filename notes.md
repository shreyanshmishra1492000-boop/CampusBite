1. Setup


- Generate the order summarries and insights using the AI functionality. 

1. api.js
  fect("")

- api fetch, authoriation, error parse

2. frontend never owns the business logic

3. JWT Authentication:
  - login -> server return{access_token, user}
          -> store in localstorage(token, user, role)
          -> Every api call attaches: Authorisation bearer <token>
          ->
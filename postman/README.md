# Restful Booker Postman assets

This folder contains an import-ready Postman collection and environment for the Restful Booker practice API.

## Files

- `restful-booker.postman_collection.json` — health check, authentication, booking list/create/read/update/partial update/delete, and delete verification. Includes collection-level pre-request and post-response scripts plus request-specific scripts.
- `restful-booker.postman_environment.json` — base URL, public demo credentials, dynamic authentication/booking variables, and response diagnostics.

## Import into Postman

1. Open Postman and select **Import**.
2. Import both JSON files.
3. Select **Restful Booker - Local** from the environment selector.
4. Confirm `baseUrl`, `username`, and `password`. The supplied credentials are the public Restful Booker demo credentials, not credentials for a personal account.
5. Save the environment if you change any values.

## Run the collection

Use the Collection Runner and keep requests in their existing order:

1. Health Check
2. Create Token
3. Get Booking IDs
4. Create Booking
5. Get Booking by ID
6. Update Booking (PUT)
7. Partially Update Booking (PATCH)
8. Delete Booking
9. Verify Booking Was Deleted

Run from **Health Check** to start a clean workflow. The collection-level pre-request script clears stale `token` and `bookingId` values, initializes a run ID, normalizes/validates `baseUrl`, checks credentials before authentication, and stops dependent requests early when a token or booking ID is missing. The existing request-level scripts generate booking data and capture the returned token and booking ID.

The collection-level post-response script runs after every request. It records the latest request name, HTTP status, response time, and timestamp in the active environment; increments a completed-request counter; and adds a shared test that fails on HTTP 5xx responses. Request-level tests still assert the expected status and endpoint-specific response data. The final delete-verification request expects HTTP 404.

## Variables

| Variable                                                                        | Purpose                               | Set by                                    |
| ------------------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------- |
| `baseUrl`                                                                       | API root URL                          | Environment                               |
| `username`, `password`                                                          | Public demo API credentials           | Environment                               |
| `token`                                                                         | Authentication token                  | Create Token request test script          |
| `bookingId`                                                                     | ID of the booking created in this run | Create Booking request test script        |
| `bookingFirstName`, `bookingLastName`                                           | Generated booking guest data          | Create Booking pre-request script         |
| `bookingCheckin`, `bookingCheckout`                                             | Generated future booking dates        | Create Booking pre-request script         |
| `updatedFirstName`                                                              | Name used by PUT                      | Create Booking pre-request script         |
| `patchedLastName`                                                               | Name used by PATCH                    | Create Booking pre-request script         |
| `currentRequestName`, `currentRequestStartedAt`                                 | Current request diagnostics           | Collection pre-request script             |
| `lastRequestName`, `lastResponseStatus`, `lastResponseTimeMs`, `lastResponseAt` | Most recent response diagnostics      | Collection post-response script           |
| `collectionRunId`, `requestsCompleted`, `lastWorkflowCompletedAt`               | Collection execution metadata         | Collection scripts (collection variables) |

## Commit to Git

Commit the collection, environment template, and this README under your repository's `postman/` directory. The included `username` and `password` are the publicly documented demo credentials. Do not commit private credentials, populated session tokens, or environment exports containing private runtime values.

Suggested layout:

```text
postman/
├── collections/
│   └── restful-booker.postman_collection.json
├── environments/
│   └── restful-booker.postman_environment.json
└── README.md
```

Suggested commit:

```bash
git add postman/
git commit -m "test: add collection-level Postman scripts"
git push
```

## References

- [Postman: Create and configure collections](https://learning.postman.com/docs/use/use-collections/create-collections)
- [Postman: Pre-request scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/pre-request-scripts)
- [Postman: Test scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts)

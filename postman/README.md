# Restful Booker Postman assets

This folder contains an import-ready Postman collection and environment for the Restful Booker practice API. The exported JSON files are kept in version control so the collection can be reviewed, imported, and executed consistently.

## Files

- `collections/restful-booker.postman_collection.json` — health check, authentication, booking list/create/read/update/partial update/delete, and delete verification. Includes collection-level pre-request and post-response scripts plus request-specific scripts.
- `environments/restful-booker.postman_environment.json` — base URL, public demo credentials, dynamic authentication/booking variables, and response diagnostics. The `password` and runtime `token` variables are marked as `secret` so Postman and the Postman CLI can mask them in supported output.

## Import into Postman

1. Open Postman and select **Import**.
2. Import both JSON files.
3. Select **Restful Booker - Local** from the environment selector.
4. Confirm `baseUrl`, `username`, and `password`. The supplied credentials are the public Restful Booker demo credentials, not credentials for a personal account.
5. Save the environment if you change any values.

The `secret` variable type masks values in supported Postman UI and CLI output; it does not encrypt the JSON file. Keep private credentials out of committed exports. Use local, uncommitted environment changes or environment variables for any non-demo credentials.

## Run the collection in Postman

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

## Run with the Postman CLI

The Postman CLI is a separate tool; it is not installed by `npm ci`. Install it once on your machine:

```bash
npm install -g postman-cli
postman --version
```

From the repository root, run the exported collection with its exported environment:

```bash
npm run postman:run
```

The npm script runs this Postman CLI command:

```bash
postman collection run postman/collections/restful-booker.postman_collection.json --environment postman/environments/restful-booker.postman_environment.json
```

The command runs the local collection and prints the run summary in the terminal. A Postman API key or sign-in is not required for a local file-based run. Sign in or provide a Postman API key only when you also want eligible run results sent to Postman Cloud. See the official [Postman CLI collection run documentation](https://learning.postman.com/docs/postman-cli/postman-cli-collections) and [CLI installation instructions](https://learning.postman.com/docs/postman-cli/postman-cli-installation/).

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

Commit the collection, environment template, README, and npm script. The included `username` and `password` are the publicly documented demo credentials. Do not commit private credentials, populated session tokens, or environment exports containing private runtime values.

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
git add package.json postman/
git commit -m "test: document Postman CLI collection run"
git push
```

## References

- [Postman: Create and configure collections](https://learning.postman.com/docs/use/use-collections/create-collections)
- [Postman: Pre-request scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/pre-request-scripts)
- [Postman: Test scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts)
- [Postman CLI: Run a collection](https://learning.postman.com/docs/postman-cli/postman-cli-collections)
- [Postman CLI: Install](https://learning.postman.com/docs/postman-cli/postman-cli-installation/)

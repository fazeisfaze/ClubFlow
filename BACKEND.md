# Go backend test foundation

Go 1.26 runs the Chi v5 router. pgx/v5 provides a PostgreSQL connection pool and Testify supplies
assertions. The only API in this foundation is `GET /api/ready`. It returns HTTP 200 with
`{"status":"ready"}` when PostgreSQL responds and HTTP 503 with `{"status":"unavailable"}`
otherwise. The React prototype continues to use its existing fixtures. There are no recruitment
tables or production persistence features in this foundation.

Run with a disposable PostgreSQL 17 database. These commands use Bash syntax and test-only
credentials:

```sh
docker run -d --rm --name clubflow-ci-postgres \
  -e POSTGRES_USER=clubflow -e POSTGRES_PASSWORD=clubflow \
  -e POSTGRES_DB=clubflow_test -p 127.0.0.1:55432:5432 postgres:17
docker exec clubflow-ci-postgres pg_isready -U clubflow -d clubflow_test

cd server
export TEST_DATABASE_URL='postgres://clubflow:clubflow@127.0.0.1:55432/clubflow_test?sslmode=disable'
test -z "$(gofmt -l .)"
go vet -tags integration ./...
go test -race -count=1 -timeout 4m ./...
go test -race -tags integration -p 1 -count=1 -timeout 4m ./...
go build ./...

DATABASE_URL="$TEST_DATABASE_URL" PORT=3001 go run ./cmd/api
# In a second terminal: curl -i http://localhost:3001/api/ready
# After stopping the API: docker stop clubflow-ci-postgres
```

On Windows, use a compatible C compiler for Go's race detector. The tagged suite requires
`TEST_DATABASE_URL` and fails if it cannot connect to PostgreSQL 17. It starts a real HTTP
test server and checks both readiness responses. The untagged unit test runs without a database.

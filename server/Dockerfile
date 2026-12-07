FROM golang:1.26-bookworm

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN go build -o /usr/local/bin/clubflow-api ./cmd/api \
 && go build -o /usr/local/bin/clubflow-seed ./cmd/seed

ENV GOPROXY=off \
    GOSUMDB=off \
    GOTOOLCHAIN=local \
    PORT=3001 \
    UPLOAD_DIR=/tmp/clubflow-uploads \
    APP_TODAY=2026-11-08

EXPOSE 3001

CMD ["/usr/local/bin/clubflow-api"]

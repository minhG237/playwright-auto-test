ARG PLAYWRIGHT_VERSION=1.66.0
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble

ARG PLAYWRIGHT_VERSION
WORKDIR /app

COPY package.json package-lock.json ./

RUN node -e "const v=require('./package.json').devDependencies['@playwright/test']; \
if (v !== process.env.PLAYWRIGHT_VERSION) { \
  console.error('Version mismatch: package.json has @playwright/test ' + v + ' but the image is ' + process.env.PLAYWRIGHT_VERSION + '. Update ARG PLAYWRIGHT_VERSION in the Dockerfile.'); \
  process.exit(1); }"

RUN npm ci

COPY . .

ENV CI=true \
    REPORTS_DIR=reports

ENTRYPOINT ["npx", "playwright", "test"]

import { test as base, expect } from '@playwright/test';
import { config } from '../config/env';

const isThirdPartyRequest = (url: URL): boolean => {
  const siteHostname = new URL(config.baseUrl).hostname;
  return url.protocol.startsWith('http') && !url.hostname.endsWith(siteHostname);
};

export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(isThirdPartyRequest, (route) => route.abort());
    await use(context);
  },
});

export { expect };

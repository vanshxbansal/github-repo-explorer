import type { Handler, HandlerEvent, HandlerContext, HandlerResponse } from '@netlify/functions';
import serverless from 'serverless-http';
import { createApp, prepareApp } from '../../server/src/createApp.js';

type ServerlessHandler = (
  event: HandlerEvent,
  context: HandlerContext,
) => Promise<HandlerResponse>;

let cachedHandler: ServerlessHandler | null = null;

async function getHandler(): Promise<ServerlessHandler> {
  if (!cachedHandler) {
    await prepareApp();
    cachedHandler = serverless(createApp()) as ServerlessHandler;
  }
  return cachedHandler;
}

export const handler: Handler = async (event, context) => {
  const fn = await getHandler();
  return fn(event, context);
};

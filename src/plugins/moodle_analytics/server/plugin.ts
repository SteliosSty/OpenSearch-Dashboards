import {
  PluginInitializerContext,
  CoreSetup,
  CoreStart,
  Plugin,
  Logger,
} from '../../../core/server';

import { MoodleAnalyticsPluginSetup, MoodleAnalyticsPluginStart } from './types';
import { defineRoutes } from './routes';

export class MoodleAnalyticsPlugin
  implements Plugin<MoodleAnalyticsPluginSetup, MoodleAnalyticsPluginStart> {
  private readonly logger: Logger;

  constructor(initializerContext: PluginInitializerContext) {
    this.logger = initializerContext.logger.get();
  }

  public setup(core: CoreSetup) {
    this.logger.debug('moodleAnalytics: Setup');
    const router = core.http.createRouter();

    // Register server side APIs
    defineRoutes(router);

    return {};
  }

  public start(core: CoreStart) {
    this.logger.debug('moodleAnalytics: Started');
    return {};
  }

  public stop() {}
}

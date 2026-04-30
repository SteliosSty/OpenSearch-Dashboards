import {
  PluginInitializerContext,
  CoreSetup,
  CoreStart,
  Plugin,
  Logger,
} from '../../../core/server';

import { MoodleTrainingAnalyticsPluginSetup, MoodleTrainingAnalyticsPluginStart } from './types';
import { defineRoutes } from './routes';

export class MoodleTrainingAnalyticsPlugin
  implements Plugin<MoodleTrainingAnalyticsPluginSetup, MoodleTrainingAnalyticsPluginStart> {
  private readonly logger: Logger;

  constructor(initializerContext: PluginInitializerContext) {
    this.logger = initializerContext.logger.get();
  }

  public setup(core: CoreSetup) {
    this.logger.debug('moodleTrainingAnalytics: Setup');
    const router = core.http.createRouter();

    defineRoutes(router);

    return {};
  }

  public start(core: CoreStart) {
    this.logger.debug('moodleTrainingAnalytics: Started');
    return {};
  }

  public stop() {}
}

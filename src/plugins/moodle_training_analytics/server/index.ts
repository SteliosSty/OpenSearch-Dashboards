import { PluginInitializerContext } from '../../../core/server';

import { MoodleTrainingAnalyticsPlugin } from './plugin';

export function plugin(initializerContext: PluginInitializerContext) {
  return new MoodleTrainingAnalyticsPlugin(initializerContext);
}

export { MoodleTrainingAnalyticsPluginSetup, MoodleTrainingAnalyticsPluginStart } from './types';

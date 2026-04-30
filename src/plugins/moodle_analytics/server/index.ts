import { PluginInitializerContext } from '../../../core/server';
import { MoodleAnalyticsPlugin } from './plugin';

// This exports static code and TypeScript types,
// as well as, OpenSearch Dashboards Platform `plugin()` initializer.

export function plugin(initializerContext: PluginInitializerContext) {
  return new MoodleAnalyticsPlugin(initializerContext);
}

export { MoodleAnalyticsPluginSetup, MoodleAnalyticsPluginStart } from './types';

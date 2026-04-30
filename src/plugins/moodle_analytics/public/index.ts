import './index.scss';

import { MoodleAnalyticsPlugin } from './plugin';

// This exports static code and TypeScript types,
// as well as, OpenSearch Dashboards Platform `plugin()` initializer.
export function plugin() {
  return new MoodleAnalyticsPlugin();
}
export { MoodleAnalyticsPluginSetup, MoodleAnalyticsPluginStart } from './types';

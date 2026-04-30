import './index.scss';

import { MoodleTrainingAnalyticsPlugin } from './plugin';

export function plugin() {
  return new MoodleTrainingAnalyticsPlugin();
}
export { MoodleTrainingAnalyticsPluginSetup, MoodleTrainingAnalyticsPluginStart } from './types';

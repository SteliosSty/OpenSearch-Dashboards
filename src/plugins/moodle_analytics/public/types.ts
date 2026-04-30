import { NavigationPublicPluginStart } from '../../navigation/public';
import { EmbeddableSetup } from '../../embeddable/public';

export interface MoodleAnalyticsPluginSetup {
  getGreeting: () => string;
}
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface MoodleAnalyticsPluginStart {}

export interface MoodleAnalyticsPluginSetupDependencies {
  embeddable: EmbeddableSetup;
}

export interface AppPluginStartDependencies {
  navigation: NavigationPublicPluginStart;
}

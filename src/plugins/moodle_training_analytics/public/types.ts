import { NavigationPublicPluginStart } from '../../navigation/public';
import { EmbeddableSetup } from '../../embeddable/public';

export interface MoodleTrainingAnalyticsPluginSetup {
  getGreeting: () => string;
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface MoodleTrainingAnalyticsPluginStart {}

export interface MoodleTrainingAnalyticsPluginSetupDependencies {
  embeddable: EmbeddableSetup;
}

export interface AppPluginStartDependencies {
  navigation: NavigationPublicPluginStart;
}

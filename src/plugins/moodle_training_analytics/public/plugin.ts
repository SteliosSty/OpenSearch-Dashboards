import { AppMountParameters, CoreSetup, CoreStart, Plugin } from '../../../core/public';
import {
  MoodleTrainingAnalyticsPluginSetup,
  MoodleTrainingAnalyticsPluginStart,
  AppPluginStartDependencies,
  MoodleTrainingAnalyticsPluginSetupDependencies,
} from './types';
import { PLUGIN_NAME } from '../common';
import { MOODLE_TRAINING_ANALYTICS_EMBEDDABLE } from './embeddable/constants';
import { MoodleTrainingAnalyticsEmbeddableFactoryDefinition } from './embeddable/moodle_training_analytics_embeddable_factory';

export class MoodleTrainingAnalyticsPlugin
  implements Plugin<MoodleTrainingAnalyticsPluginSetup, MoodleTrainingAnalyticsPluginStart> {
  public setup(
    core: CoreSetup,
    deps: MoodleTrainingAnalyticsPluginSetupDependencies
  ): MoodleTrainingAnalyticsPluginSetup {
    core.application.register({
      id: 'moodleTrainingAnalytics',
      title: PLUGIN_NAME,
      async mount(params: AppMountParameters) {
        const { renderApp } = await import('./application');
        const [coreStart, depsStart] = await core.getStartServices();
        return renderApp(coreStart, depsStart as AppPluginStartDependencies, params);
      },
    });

    deps.embeddable.registerEmbeddableFactory(
      MOODLE_TRAINING_ANALYTICS_EMBEDDABLE,
      new MoodleTrainingAnalyticsEmbeddableFactoryDefinition(() => core.getStartServices() as any)
    );

    return {
      getGreeting() {
        return `Hello from ${PLUGIN_NAME}!`;
      },
    };
  }

  public start(core: CoreStart): MoodleTrainingAnalyticsPluginStart {
    return {};
  }

  public stop() {}
}

import { AppMountParameters, CoreSetup, CoreStart, Plugin } from '../../../core/public';
import {
  MoodleAnalyticsPluginSetup,
  MoodleAnalyticsPluginStart,
  AppPluginStartDependencies,
  MoodleAnalyticsPluginSetupDependencies,
} from './types';
import { PLUGIN_NAME } from '../common';
import { MOODLE_ANALYTICS_EMBEDDABLE } from './embeddable/constants';
import { MoodleAnalyticsEmbeddableFactoryDefinition } from './embeddable/moodle_analytics_embeddable_factory';

export class MoodleAnalyticsPlugin
  implements Plugin<MoodleAnalyticsPluginSetup, MoodleAnalyticsPluginStart> {
  public setup(
    core: CoreSetup,
    deps: MoodleAnalyticsPluginSetupDependencies
  ): MoodleAnalyticsPluginSetup {
    // Register an application into the side navigation menu
    core.application.register({
      id: 'moodleAnalytics',
      title: PLUGIN_NAME,
      async mount(params: AppMountParameters) {
        // Load application bundle
        const { renderApp } = await import('./application');
        // Get start services as specified in opensearch_dashboards.json
        const [coreStart, depsStart] = await core.getStartServices();
        // Render the application
        return renderApp(coreStart, depsStart as AppPluginStartDependencies, params);
      },
    });

    deps.embeddable.registerEmbeddableFactory(
      MOODLE_ANALYTICS_EMBEDDABLE,
      new MoodleAnalyticsEmbeddableFactoryDefinition(() => core.getStartServices() as any)
    );

    // Return methods that should be available to other plugins
    return {
      getGreeting() {
        return `Hello from ${PLUGIN_NAME}!`;
      },
    };
  }

  public start(core: CoreStart): MoodleAnalyticsPluginStart {
    return {};
  }

  public stop() {}
}

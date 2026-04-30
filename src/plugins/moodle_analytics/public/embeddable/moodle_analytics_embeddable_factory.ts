import { CoreStart } from '../../../../core/public';
import { EmbeddableFactoryDefinition, IContainer } from '../../../embeddable/public';

import { MOODLE_ANALYTICS_EMBEDDABLE } from './constants';
import {
  MoodleAnalyticsEmbeddable,
  MoodleAnalyticsEmbeddableInput,
} from './moodle_analytics_embeddable';

type GetStartServices = () => Promise<[CoreStart, any, any]>;
const newId = () => `moodle-analytics-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export class MoodleAnalyticsEmbeddableFactoryDefinition
  implements EmbeddableFactoryDefinition<MoodleAnalyticsEmbeddableInput> {
  public readonly type = MOODLE_ANALYTICS_EMBEDDABLE;

  constructor(private readonly getStartServices: GetStartServices) {}

  public getDisplayName() {
    return 'Moodle Analytics Panel';
  }

  public getIconType() {
    return 'dashboardApp';
  }

  public canCreateNew() {
    return true;
  }

  public async getExplicitInput(): Promise<MoodleAnalyticsEmbeddableInput> {
    return {
      id: newId(),
      title: 'Moodle Analytics Panel',
    };
  }

  public async create(initialInput: MoodleAnalyticsEmbeddableInput, parent?: IContainer) {
    const [coreStart] = await this.getStartServices();
    return new MoodleAnalyticsEmbeddable(
      initialInput,
      { http: coreStart.http, notifications: coreStart.notifications },
      parent
    );
  }

  public isEditable() {
    return true;
  }
}

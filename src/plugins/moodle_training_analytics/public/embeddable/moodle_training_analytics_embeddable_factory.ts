import { CoreStart } from '../../../../core/public';
import { EmbeddableFactoryDefinition, IContainer } from '../../../embeddable/public';

import { MOODLE_TRAINING_ANALYTICS_EMBEDDABLE } from './constants';
import {
  MoodleTrainingAnalyticsEmbeddable,
  MoodleTrainingAnalyticsEmbeddableInput,
} from './moodle_training_analytics_embeddable';

type GetStartServices = () => Promise<[CoreStart, any, any]>;
const newId = () => `moodle-training-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export class MoodleTrainingAnalyticsEmbeddableFactoryDefinition
  implements EmbeddableFactoryDefinition<MoodleTrainingAnalyticsEmbeddableInput> {
  public readonly type = MOODLE_TRAINING_ANALYTICS_EMBEDDABLE;

  constructor(private readonly getStartServices: GetStartServices) {}

  public getDisplayName() {
    return 'Moodle Training Panel';
  }

  public getIconType() {
    return 'dashboardApp';
  }

  public canCreateNew() {
    return true;
  }

  public async getExplicitInput(): Promise<MoodleTrainingAnalyticsEmbeddableInput> {
    return {
      id: newId(),
      title: 'Moodle Training Panel',
    };
  }

  public async create(initialInput: MoodleTrainingAnalyticsEmbeddableInput, parent?: IContainer) {
    const [coreStart] = await this.getStartServices();
    return new MoodleTrainingAnalyticsEmbeddable(
      initialInput,
      { http: coreStart.http, notifications: coreStart.notifications },
      parent
    );
  }

  public isEditable() {
    return true;
  }
}
